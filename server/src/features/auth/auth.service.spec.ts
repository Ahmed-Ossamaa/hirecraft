import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { DataSource } from 'typeorm';
import {
  JsonWebTokenError,
  JwtService,
  NotBeforeError,
  TokenExpiredError,
} from '@nestjs/jwt';
import jwtConfig from '../../config/jwt.config';
import appConfig from '@/config/app.config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RateLimitService } from '@/common/rate-limiting/rate-limit.service';
import * as bcrypt from 'bcrypt';
import { hashRefreshToken } from './refresh-token-hash';

jest.mock('bcrypt', () => ({ compare: jest.fn(), hash: jest.fn() }));

describe('AuthService', () => {
  let service: AuthService;
  let users: Record<string, jest.Mock>;
  let jwt: jest.Mocked<Pick<JwtService, 'verifyAsync' | 'signAsync'>>;
  let rateLimits: Record<string, jest.Mock>;
  let members: Record<string, jest.Mock>;

  beforeEach(async () => {
    jest.clearAllMocks();
    users = {
      findForAuthById: jest.fn(),
      updateRefreshToken: jest.fn().mockResolvedValue(true),
    };
    jwt = { verifyAsync: jest.fn(), signAsync: jest.fn() };
    rateLimits = {
      assertLoginAccountAllowed: jest.fn(),
      recordLoginFailure: jest.fn(),
      resetLoginFailures: jest.fn(),
      consumeRefreshUser: jest.fn(),
    };
    members = { getMembershipByUserId: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: users,
        },
        {
          provide: CompaniesService,
          useValue: {},
        },
        {
          provide: CompanyMembersService,
          useValue: members,
        },
        {
          provide: DataSource,
          useValue: {},
        },
        {
          provide: JwtService,
          useValue: jwt,
        },
        {
          provide: jwtConfig.KEY,
          useValue: {
            accessSecret: 'access',
            accessExpires: '15m',
            refreshSecret: 'refresh',
            refreshExpires: '7d',
          },
        },
        {
          provide: appConfig.KEY,
          useValue: {},
        },
        {
          provide: EventEmitter2,
          useValue: {},
        },
        {
          provide: RateLimitService,
          useValue: rateLimits,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it.each([
    new JsonWebTokenError('invalid token'),
    new TokenExpiredError('jwt expired', new Date(0)),
    new NotBeforeError('jwt not active', new Date(0)),
  ])(
    'rejects $name as 401 without charging the refresh bucket',
    async (error) => {
      jwt.verifyAsync.mockRejectedValue(error);

      await expect(service.refreshTokens('invalid')).rejects.toMatchObject({
        status: 401,
      });
      expect(rateLimits.consumeRefreshUser).not.toHaveBeenCalled();
      expect(users.findForAuthById).not.toHaveBeenCalled();
    },
  );

  it.each([
    { label: 'missing user', authData: null },
    {
      label: 'revoked session',
      authData: { user: { id: 'user-1' }, hashedRefreshToken: null },
    },
    {
      label: 'mismatched token',
      authData: {
        user: { id: 'user-1' },
        hashedRefreshToken: hashRefreshToken('different-token'),
      },
    },
  ])('rejects a $label as 401', async ({ authData }) => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    users.findForAuthById.mockResolvedValue(authData);

    await expect(service.refreshTokens('valid')).rejects.toMatchObject({
      status: 401,
    });
    expect(jwt.signAsync).not.toHaveBeenCalled();
    expect(users.updateRefreshToken).not.toHaveBeenCalled();
  });

  it('preserves refresh rate-limit errors and their retry metadata', async () => {
    const error = Object.assign(
      new HttpException(
        { code: 'RATE_LIMIT_EXCEEDED', message: 'Rate limit exceeded' },
        HttpStatus.TOO_MANY_REQUESTS,
      ),
      { retryAfterSeconds: 60 },
    );
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    rateLimits.consumeRefreshUser.mockRejectedValue(error);

    await expect(service.refreshTokens('valid')).rejects.toBe(error);
    expect(users.findForAuthById).not.toHaveBeenCalled();
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('preserves unexpected JWT verification failures', async () => {
    const error = new Error('Verification unavailable');
    jwt.verifyAsync.mockRejectedValue(error);

    await expect(service.refreshTokens('valid')).rejects.toBe(error);
    expect(rateLimits.consumeRefreshUser).not.toHaveBeenCalled();
  });

  it('preserves database failures during refresh', async () => {
    const error = new Error('Database unavailable');
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    users.findForAuthById.mockRejectedValue(error);

    await expect(service.refreshTokens('valid')).rejects.toBe(error);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('preserves refresh token rotation after a verified user limit check', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    rateLimits.consumeRefreshUser.mockResolvedValue(undefined);
    users.findForAuthById.mockResolvedValue({
      user: { id: 'user-1' },
      hashedRefreshToken: hashRefreshToken('valid'),
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jest
      .spyOn(service as unknown as { issueTokens: jest.Mock }, 'issueTokens')
      .mockResolvedValue({
        accessToken: 'next-access',
        refreshToken: 'next-refresh',
      });

    await expect(service.refreshTokens('valid')).resolves.toEqual({
      accessToken: 'next-access',
      refreshToken: 'next-refresh',
    });
    expect(rateLimits.consumeRefreshUser).toHaveBeenCalledWith('user-1');
    expect(users.updateRefreshToken).toHaveBeenCalledWith(
      'user-1',
      hashRefreshToken('next-refresh'),
      hashRefreshToken('valid'),
    );
  });

  it('records a failed login using the normalized account', async () => {
    users.findForAuthById.mockReset();
    users.findForAuthByEmail = jest.fn().mockResolvedValue(null);

    await expect(
      service.login({ email: '  Person@Example.com ', password: 'bad' }),
    ).rejects.toMatchObject({ status: 401 });
    expect(rateLimits.assertLoginAccountAllowed).toHaveBeenCalledWith(
      'person@example.com',
    );
    expect(rateLimits.recordLoginFailure).toHaveBeenCalledWith(
      'person@example.com',
    );
    expect(rateLimits.resetLoginFailures).not.toHaveBeenCalled();
  });

  it('resets failed login counters after valid credentials', async () => {
    users.findForAuthByEmail = jest.fn().mockResolvedValue({
      user: {
        id: 'user-1',
        email: 'person@example.com',
        userType: 'CANDIDATE',
        isEmailVerified: true,
      },
      passwordHash: 'hash',
      hashedRefreshToken: null,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwt.signAsync
      .mockResolvedValueOnce('access-token')
      .mockResolvedValueOnce('refresh-token');

    await service.login({ email: 'PERSON@example.com', password: 'valid' });

    expect(rateLimits.resetLoginFailures).toHaveBeenCalledWith(
      'person@example.com',
    );
    expect(users.updateRefreshToken).toHaveBeenCalledWith(
      'user-1',
      hashRefreshToken('refresh-token'),
      undefined,
    );
  });

  it('preserves logout revocation behavior', async () => {
    await service.logout('user-1');
    expect(users.updateRefreshToken).toHaveBeenCalledWith('user-1', null);
  });

  it('issues distinct refresh identifiers even when logins occur in the same second', async () => {
    users.findForAuthByEmail = jest.fn().mockResolvedValue({
      user: {
        id: 'user-1',
        email: 'user@example.test',
        isBanned: false,
        isEmailVerified: true,
      },
      passwordHash: 'hash',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwt.signAsync.mockResolvedValue('token');
    await service.login({ email: 'user@example.test', password: 'valid' });
    await service.login({ email: 'user@example.test', password: 'valid' });
    const refreshOptions = jwt.signAsync.mock.calls.flatMap(([, options]) =>
      options?.secret === 'refresh' ? [options] : [],
    );
    expect(refreshOptions).toHaveLength(2);
    expect(refreshOptions[0].jwtid).toEqual(expect.any(String));
    expect(refreshOptions[0].jwtid).not.toBe(refreshOptions[1].jwtid);
    expect(jwt.signAsync.mock.calls[0][1]?.jwtid).toBeUndefined();
  });

  it('rejects banned accounts at login without issuing tokens', async () => {
    users.findForAuthByEmail = jest.fn().mockResolvedValue({
      user: { id: 'user-1', isBanned: true, isEmailVerified: true },
      passwordHash: 'hash',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    await expect(
      service.login({ email: 'person@example.com', password: 'valid' }),
    ).rejects.toMatchObject({
      status: 403,
      response: { code: 'ACCOUNT_BANNED' },
    });
    expect(jwt.signAsync).not.toHaveBeenCalled();
    expect(users.updateRefreshToken).not.toHaveBeenCalled();
  });

  it('rejects banned accounts during refresh even after their session was cleared', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    users.findForAuthById.mockResolvedValue({
      user: { id: 'user-1', isBanned: true },
      hashedRefreshToken: null,
    });
    await expect(service.refreshTokens('valid')).rejects.toMatchObject({
      status: 403,
      response: { code: 'ACCOUNT_BANNED' },
    });
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('does not return refresh tokens when conditional persistence loses a revocation race', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    users.findForAuthById.mockResolvedValue({
      user: { id: 'user-1', isBanned: false },
      hashedRefreshToken: hashRefreshToken('valid'),
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwt.signAsync.mockResolvedValue('signed-token');
    users.updateRefreshToken.mockResolvedValue(false);
    await expect(service.refreshTokens('valid')).rejects.toMatchObject({
      status: 401,
    });
    expect(users.updateRefreshToken).toHaveBeenCalledWith(
      'user-1',
      hashRefreshToken('signed-token'),
      hashRefreshToken('valid'),
    );
  });
});
