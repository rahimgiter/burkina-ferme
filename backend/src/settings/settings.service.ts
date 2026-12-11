import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateExploitationSettingsDto } from './dto/update-exploitation.dto';
import { CreateUserSettingsDto } from './dto/create-user.dto';
import { UpdateUserSettingsDto } from './dto/update-user.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getExploitation(tenantId: string) {
    const expl = await this.prisma.exploitation.findFirst({ where: { tenantId } });
    if (!expl) throw new NotFoundException('Exploitation introuvable');

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });

    return {
      ...expl,
      tenant: { name: tenant?.name, slug: tenant?.slug, status: tenant?.status },
      // Champs additionnels stockes dans description pour demo (phone, email, etc.)
      phone: null,
      email: null,
    };
  }

  async updateExploitation(dto: UpdateExploitationSettingsDto, tenantId: string) {
    const expl = await this.prisma.exploitation.findFirst({ where: { tenantId } });
    if (!expl) throw new NotFoundException('Exploitation introuvable');

    return this.prisma.exploitation.update({
      where: { id: expl.id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.country !== undefined && { country: dto.country }),
        ...(dto.currency !== undefined && { currency: dto.currency }),
        ...(dto.timezone !== undefined && { timezone: dto.timezone }),
      },
    });
  }

  async uploadLogo(fileBuffer: Buffer, mimeType: string, tenantId: string) {
    const allowedMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedMimes.includes(mimeType)) {
      throw new BadRequestException('Format non supporte. Utilisez PNG, JPEG ou WebP.');
    }
    if (fileBuffer.length > 500 * 1024) {
      throw new BadRequestException('Logo trop volumineux (max 500 Ko)');
    }

    const expl = await this.prisma.exploitation.findFirst({ where: { tenantId } });
    if (!expl) throw new NotFoundException('Exploitation introuvable');

    const dataUrl = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;

    return this.prisma.exploitation.update({
      where: { id: expl.id },
      data: { logoUrl: dataUrl },
    });
  }

  async removeLogo(tenantId: string) {
    const expl = await this.prisma.exploitation.findFirst({ where: { tenantId } });
    if (!expl) throw new NotFoundException('Exploitation introuvable');

    return this.prisma.exploitation.update({
      where: { id: expl.id },
      data: { logoUrl: null },
    });
  }

  async listUsers(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
      orderBy: [{ isActive: 'desc' }, { role: 'asc' }, { firstName: 'asc' }],
    });
  }

  async createUser(dto: CreateUserSettingsDto, tenantId: string, currentRole: string) {
    if (currentRole !== 'owner' && currentRole !== 'super_admin' && currentRole !== 'admin') {
      throw new BadRequestException('Seul un proprietaire ou administrateur peut creer des utilisateurs');
    }

    const existing = await this.prisma.user.findFirst({
      where: { tenantId, email: dto.email },
    });
    if (existing) throw new BadRequestException('Un utilisateur avec cet email existe deja');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        tenantId,
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: dto.role,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async updateUser(id: string, dto: UpdateUserSettingsDto, tenantId: string, currentRole: string) {
    if (currentRole !== 'owner' && currentRole !== 'super_admin' && currentRole !== 'admin') {
      throw new BadRequestException('Permission insuffisante');
    }

    const user = await this.prisma.user.findFirst({ where: { id, tenantId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    if (user.role === 'owner' && dto.role && dto.role !== 'owner') {
      throw new BadRequestException('Impossible de changer le role du proprietaire');
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.firstName !== undefined && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.role !== undefined && { role: dto.role }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
      },
    });
  }

  async getSubscription(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    const counts = await Promise.all([
      this.prisma.user.count({ where: { tenantId } }),
      this.prisma.exploitation.count({ where: { tenantId } }),
    ]);

    // Statut demo simplifie
    return {
      plan: 'demo',
      planLabel: 'Demonstration',
      status: tenant?.status || 'active',
      since: tenant?.createdAt,
      limits: {
        users: { used: counts[0], max: 50 },
        exploitations: { used: counts[1], max: 5 },
      },
    };
  }
}