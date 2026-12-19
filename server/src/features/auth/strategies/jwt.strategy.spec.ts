/* eslint-disable @typescript-eslint/no-unsafe-return */
import { JwtService } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { UserType } from '@/features/users/domain/user-type.enum';
import { JwtPayload } from '@/common/types/jwt.types';

describe('accepted access-token lifetime after account ban', () => {
  const config = {
    accessSecret: 'access-test',
    accessExpires: '15m' as const,
    refreshSecret: 'refresh-test',
    refreshExpires: '7d' as const,
  };
  it('validates signed claims without an account-status dependency and expires them normally', () => {
    const jwt = new JwtService();
    const strategy = new JwtStrategy(config);
    const issuedAt = Math.floor(Date.now() / 1000);
    const token = jwt.sign(
      {
        sub: 'user',
        email: 'user@example.test',
        userType: UserType.CANDIDATE,
        iat: issuedAt,
      },
      { secret: config.accessSecret, expiresIn: config.accessExpires },
    );
    const payload: JwtPayload = jwt.verify(token, {
      secret: config.accessSecret,
      clockTimestamp: issuedAt + 899,
    });
    expect(strategy.validate(payload)).toMatchObject({
      id: 'user',
      userType: UserType.CANDIDATE,
    });
    expect(() =>
      jwt.verify(token, {
        secret: config.accessSecret,
        clockTimestamp: issuedAt + 901,
      }),
    ).toThrow();
  });
});
