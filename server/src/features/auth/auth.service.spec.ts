import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { CompaniesService } from '../companies/companies.service';
import { CompanyMembersService } from '../company-members/company-members.service';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import jwtConfig from '../../config/jwt.config';
import appConfig from '@/config/app.config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RateLimitService } from '@/common/rate-limiting/rate-limit.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({ compare: jest.fn(), hash: jest.fn() }));

describe('AuthService', () => {
  let service: AuthService;
  let users: Record<string, jest.Mock>;
  let jwt: Record<string, jest.Mock>;
  let rateLimits: Record<string, jest.Mock>;
  let members: Record<string, jest.Mock>;

  beforeEach(async () => {
    jest.clearAllMocks();
    users = {
      findForAuthById: jest.fn(),
      updateRefreshToken: jest.fn(),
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

  it('does not charge the verified-user refresh bucket for invalid refresh JWTs', async () => {
    jwt.verifyAsync.mockRejectedValue(new Error('invalid token'));

    await expect(service.refreshTokens('invalid')).rejects.toMatchObject({
      status: 403,
    });
    expect(rateLimits.consumeRefreshUser).not.toHaveBeenCalled();
  });

  it('preserves refresh token rotation after a verified user limit check', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    rateLimits.consumeRefreshUser.mockResolvedValue(undefined);
    users.findForAuthById.mockResolvedValue({
      user: { id: 'user-1' },
      hashedRefreshToken: 'old-hash',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (bcrypt.hash as jest.Mock).mockResolvedValue('new-hash');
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
    expect(users.updateRefreshToken).toHaveBeenCalledWith('user-1', 'new-hash');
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
    (bcrypt.hash as jest.Mock).mockResolvedValue('refresh-hash');
    jwt.signAsync
      .mockResolvedValueOnce('access-token')
      .mockResolvedValueOnce('refresh-token');

    await service.login({ email: 'PERSON@example.com', password: 'valid' });

    expect(rateLimits.resetLoginFailures).toHaveBeenCalledWith(
      'person@example.com',
    );
    expect(users.updateRefreshToken).toHaveBeenCalledWith(
      'user-1',
      'refresh-hash',
    );
  });

  it('preserves logout revocation behavior', async () => {
    await service.logout('user-1');
    expect(users.updateRefreshToken).toHaveBeenCalledWith('user-1', null);
  });
});
