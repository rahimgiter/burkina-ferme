import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  // ---- Login ----
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });
    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Compte desactive');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.generateTokens(user.id, user.email, user.role, user.tenantId);
  }

  // ---- Register (appele par le super-admin) ----
  async register(dto: RegisterDto, createdBy: string) {
    const existing = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Un compte avec cet email existe deja');
    }

    const creator = await this.prisma.user.findUnique({ where: { id: createdBy } });
    if (!creator || creator.role !== 'super_admin') {
      throw new UnauthorizedException('Seul le super-admin peut creer des comptes');
    }

    // --- Extraction dans des variables locales pour le type narrowing ---
    const tenantName = dto.tenantName;
    const tenantSlug = dto.tenantSlug;
    if (!tenantName || !tenantSlug) {
      throw new BadRequestException('tenantName et tenantSlug sont obligatoires');
    }

    const exploitationName = dto.exploitationName || tenantName;

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const result = await this.prisma.$transaction(async (tx) => {
      // Creer le tenant
      const tenant = await tx.tenant.create({
        data: {
          name: tenantName,
          slug: tenantSlug,
          email: dto.email,
          phone: dto.phone,
          status: 'active',
        },
      });

      // Creer l'exploitation
      const exploitation = await tx.exploitation.create({
        data: {
          tenantId: tenant.id,
          name: exploitationName,
        },
      });

      // Creer l'utilisateur proprietaire
      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: dto.email,
          passwordHash,
          firstName: dto.firstName,
          lastName: dto.lastName,
          phone: dto.phone,
          role: 'owner',
        },
      });

      return { tenant, exploitation, user };
    });

    return {
      message: 'Compte cree avec succes',
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        role: result.user.role,
        tenantId: result.user.tenantId,
      },
      tenant: { id: result.tenant.id, name: result.tenant.name },
      exploitation: { id: result.exploitation.id, name: result.exploitation.name },
    };
  }

  // ---- Refresh token ----
  async refresh(refreshToken: string) {
    try {
      const payload = this.jwt.verify(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET') || 'change_me',
      });
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Utilisateur invalide');
      }
      return this.generateTokens(user.id, user.email, user.role, user.tenantId);
    } catch {
      throw new UnauthorizedException('Refresh token invalide ou expire');
    }
  }

  // ---- Profil ----
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: {
          select: {
            onboardingCompleted: true,
            tourCompleted: true,
          },
        },
      },
    });
    if (!user) throw new UnauthorizedException('Utilisateur introuvable');

    return {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      onboardingCompleted: user.tenant.onboardingCompleted,
      tourCompleted: user.tenant.tourCompleted,
    };
  }

  // ---- Generation des tokens ----
  private async generateTokens(
    userId: string,
    email: string,
    role: string,
    tenantId: string,
  ) {
    const payload = { sub: userId, email, role, tenantId };

    const accessToken = this.jwt.sign(payload, {
      secret: this.config.get<string>('JWT_SECRET') || 'change_me',
      expiresIn: '15m',
    });

    const refreshToken = this.jwt.sign(payload, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET') || 'change_me',
      expiresIn: '30d',
    });

    return { accessToken, refreshToken, role, tenantId };
  }
}