import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import {
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: { refreshTokens: jest.Mock };

  beforeEach(async () => {
    authService = { refreshTokens: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('preserves ACCOUNT_BANNED as 403, never an access-token refresh trigger', async () => {
    const response = { cookie: jest.fn() };
    authService.refreshTokens.mockRejectedValue(
      new HttpException(
        { code: 'ACCOUNT_BANNED', message: 'Your account has been suspended.' },
        HttpStatus.FORBIDDEN,
      ),
    );
    await expect(
      controller.refresh(
        { cookies: { refresh_token: 'token' } } as never,
        response as never,
      ),
    ).rejects.toMatchObject({
      status: 403,
      response: { code: 'ACCOUNT_BANNED' },
    });
    expect(response.cookie).not.toHaveBeenCalled();
    expect(authService.refreshTokens).toHaveBeenCalledTimes(1);
  });

  it('keeps invalid or revoked refresh sessions as 401', async () => {
    authService.refreshTokens.mockRejectedValue(
      new UnauthorizedException('Invalid refresh token'),
    );
    await expect(
      controller.refresh(
        { cookies: { refresh_token: 'old-token' } } as never,
        { cookie: jest.fn() } as never,
      ),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('propagates unexpected refresh failures to the global exception filter', async () => {
    const error = new Error('Database unavailable');
    const response = { cookie: jest.fn() };
    authService.refreshTokens.mockRejectedValue(error);

    await expect(
      controller.refresh(
        { cookies: { refresh_token: 'token' } } as never,
        response as never,
      ),
    ).rejects.toBe(error);
    expect(response.cookie).not.toHaveBeenCalled();
  });

  it('preserves refresh rate-limit responses instead of converting them to 401', async () => {
    authService.refreshTokens.mockRejectedValue(
      new HttpException(
        {
          message: 'Rate limit exceeded',
          error: 'Too Many Requests',
          code: 'RATE_LIMIT_EXCEEDED',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      ),
    );

    await expect(
      controller.refresh(
        { cookies: { refresh_token: 'token' } } as never,
        { cookie: jest.fn() } as never,
      ),
    ).rejects.toMatchObject({ status: HttpStatus.TOO_MANY_REQUESTS });
  });
});
