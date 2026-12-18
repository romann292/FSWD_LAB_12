import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import { RefreshSessionEntity, UserEntity } from '../common/entities';
import { LoginDto, RefreshTokenDto, SignupDto } from './dto/auth.dto';

interface RefreshJwtPayload {
  sub: number;
  email: string;
  role: string;
  jti: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(RefreshSessionEntity)
    private readonly refreshSessionRepo: Repository<RefreshSessionEntity>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private sanitizeUser(user: UserEntity) {
    const { passwordHash: _removed, ...safeUser } = user;
    return safeUser;
  }

  private computeExpiresAt(duration: string): Date {
    const now = Date.now();
    const match = /^(\d+)([smhd])$/i.exec(duration.trim());
    if (!match) {
      return new Date(now + 7 * 24 * 60 * 60 * 1000);
    }
    const value = Number(match[1]);
    const unit = match[2].toLowerCase();
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return new Date(now + value * multipliers[unit]);
  }

  private async issueTokens(user: UserEntity) {
    const accessSecret = this.configService.get<string>(
      'JWT_SECRET',
      'novastore-lab10-access-secret-key-change-in-production',
    );
    const accessExpiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRATION', '15m');
    const refreshSecret = this.configService.get<string>(
      'JWT_REFRESH_SECRET',
      'novastore-lab10-refresh-secret-key-change-in-production',
    );
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d');

    const tokenId = randomUUID();

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      {
        secret: accessSecret,
        expiresIn: accessExpiresIn as never,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        jti: tokenId,
      },
      {
        secret: refreshSecret,
        expiresIn: refreshExpiresIn as never,
      },
    );

    const tokenHash = await bcrypt.hash(refreshToken, 10);
    const expiresAt = this.computeExpiresAt(refreshExpiresIn);

    await this.refreshSessionRepo.save(
      this.refreshSessionRepo.create({
        userId: user.id,
        tokenId,
        tokenHash,
        expiresAt,
        revokedAt: null,
      }),
    );

    return { accessToken, refreshToken };
  }

  async signup(dto: SignupDto) {
    const cleanEmail = dto.email.trim().toLowerCase();
    const existing = await this.userRepo.findOne({ where: { email: cleanEmail } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const cleanName = dto.name.trim();
    const avatar =
      cleanName
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'ST';

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userRepo.save(
      this.userRepo.create({
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        phone: dto.phone?.trim() ?? null,
        regNo: dto.regNo?.trim() ?? null,
        avatar,
        role: 'customer',
      }),
    );

    const tokens = await this.issueTokens(user);
    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const cleanEmail = dto.email.trim().toLowerCase();
    const user = await this.userRepo.findOne({ where: { email: cleanEmail } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.issueTokens(user);
    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async refresh(dto: RefreshTokenDto) {
    const refreshSecret = this.configService.get<string>(
      'JWT_REFRESH_SECRET',
      'novastore-lab10-refresh-secret-key-change-in-production',
    );

    let payload: RefreshJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshJwtPayload>(dto.refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    const session = await this.refreshSessionRepo.findOne({
      where: { tokenId: payload.jti, userId: payload.sub },
    });

    if (!session || session.revokedAt !== null || session.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Refresh session is revoked or expired');
    }

    const tokenMatches = await bcrypt.compare(dto.refreshToken, session.tokenHash);
    if (!tokenMatches) {
      throw new UnauthorizedException('Refresh token mismatch');
    }

    const user = await this.userRepo.findOne({ where: { id: payload.sub } });
    if (!user) {
      throw new UnauthorizedException('User account no longer exists');
    }

    session.revokedAt = new Date();
    await this.refreshSessionRepo.save(session);

    const tokens = await this.issueTokens(user);
    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  async logout(userId: number, refreshToken?: string) {
    if (refreshToken) {
      const refreshSecret = this.configService.get<string>(
        'JWT_REFRESH_SECRET',
        'novastore-lab10-refresh-secret-key-change-in-production',
      );
      try {
        const payload = await this.jwtService.verifyAsync<RefreshJwtPayload>(refreshToken, {
          secret: refreshSecret,
        });
        await this.refreshSessionRepo.update(
          { tokenId: payload.jti, userId, revokedAt: IsNull() },
          { revokedAt: new Date() },
        );
        return { message: 'Logged out and refresh session revoked' };
      } catch {
        // Fall through to revoke active sessions for this user.
      }
    }

    await this.refreshSessionRepo.update(
      { userId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    return { message: 'Logged out successfully' };
  }

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.sanitizeUser(user);
  }
}
