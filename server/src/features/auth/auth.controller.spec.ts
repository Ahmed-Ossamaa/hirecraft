import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { HttpException, HttpStatus } from '@nestjs/common';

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
