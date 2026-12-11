import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { UpdateDemoRequestDto } from './dto/update-demo-request.dto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalTenants,
      activeTenants,
      suspendedTenants,
      totalUsers,
      totalExploitations,
      totalLots,
      pendingDemoRequests,
      monthDemoRequests,
      allSales,
    ] = await Promise.all([
      this.prisma.tenant.count({ where: { slug: { not: 'burkina-ferme-platform' } } }),
      this.prisma.tenant.count({
        where: { slug: { not: 'burkina-ferme-platform' }, status: 'active' },
      }),
      this.prisma.tenant.count({
        where: { slug: { not: 'burkina-ferme-platform' }, status: 'suspended' },
      }),
      this.prisma.user.count({
        where: { tenant: { slug: { not: 'burkina-ferme-platform' } } },
      }),
      this.prisma.exploitation.count(),
      this.prisma.lot.count(),
      this.prisma.demoRequest.count({ where: { status: 'pending' } }),
      this.prisma.demoRequest.count({ where: { createdAt: { gte: firstOfMonth } } }),
      this.prisma.sale.findMany({
        where: { status: { not: 'cancelled' } },
        select: { total: true, date: true },
      }),
    ]);

    // Revenus globaux des clients (volume de ventes)
    const globalSalesVolume = allSales.reduce((s, x) => s + x.total, 0);

    // Demo requests des 30 derniers jours par jour
    const demoRequests = await this.prisma.demoRequest.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, status: true },
    });

    const demoByDay: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      demoByDay[key] = 0;
    }
    for (const r of demoRequests) {
      const key = new Date(r.createdAt).toISOString().slice(0, 10);
      if (demoByDay[key] !== undefined) demoByDay[key]++;
    }

    return {
      totalTenants,
      activeTenants,
      suspendedTenants,
      totalUsers,
      totalExploitations,
      totalLots,
      pendingDemoRequests,
      monthDemoRequests,
      globalSalesVolume,
      demoChart: Object.entries(demoByDay).map(([date, count]) => ({ date, count })),
    };
  }

  async listTenants() {
    const tenants = await this.prisma.tenant.findMany({
      where: { slug: { not: 'burkina-ferme-platform' } },
      include: {
        _count: {
          select: { users: true, exploitations: true },
        },
        users: {
          where: { role: 'owner' },
          select: { firstName: true, lastName: true, email: true, phone: true },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return tenants.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      status: t.status,
      createdAt: t.createdAt,
      owner: t.users[0] || null,
      counts: {
        users: t._count.users,
        exploitations: t._count.exploitations,
      },
    }));
  }

  async getTenant(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            createdAt: true,
            lastLoginAt: true,
          },
        },
        exploitations: {
          include: {
            _count: {
              select: { sites: true, lots: true, items: true, clients: true, sales: true },
            },
          },
        },
      },
    });

    if (!tenant) throw new NotFoundException('Tenant introuvable');
    return tenant;
  }

  async createTenant(dto: CreateTenantDto) {
    const existing = await this.prisma.tenant.findFirst({
      where: { OR: [{ slug: dto.tenantSlug }, { users: { some: { email: dto.email } } }] },
    });
    if (existing) {
      throw new BadRequestException('Ce slug ou cet email existe deja');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.tenantName,
          slug: dto.tenantSlug,
          email: dto.email,
          phone: dto.phone,
          status: 'active',
        },
      });

      const exploitation = await tx.exploitation.create({
        data: {
          tenantId: tenant.id,
          name: dto.exploitationName || dto.tenantName,
        },
      });

      const owner = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: dto.email,
          passwordHash,
          firstName: dto.firstName,
          lastName: dto.lastName,
          phone: dto.phone,
          role: 'owner',
          isActive: true,
        },
      });

      return { tenant, exploitation, owner };
    });

    return {
      message: 'Client cree avec succes',
      tenant: { id: result.tenant.id, name: result.tenant.name },
      owner: { id: result.owner.id, email: result.owner.email },
    };
  }

  async updateTenant(id: string, dto: UpdateTenantDto) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) throw new NotFoundException('Tenant introuvable');

    return this.prisma.tenant.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });
  }

  async listDemoRequests(status?: string) {
    return this.prisma.demoRequest.findMany({
      where: status ? { status } : {},
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async updateDemoRequest(id: string, dto: UpdateDemoRequestDto) {
    const req = await this.prisma.demoRequest.findUnique({ where: { id } });
    if (!req) throw new NotFoundException('Demande introuvable');

    return this.prisma.demoRequest.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && {
          status: dto.status,
          handledAt: dto.status !== 'pending' ? new Date() : null,
        }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }

  async convertDemoRequest(id: string) {
    const req = await this.prisma.demoRequest.findUnique({ where: { id } });
    if (!req) throw new NotFoundException('Demande introuvable');
    if (req.status === 'converted') {
      throw new BadRequestException('Cette demande a deja ete convertie');
    }

    // Genere slug a partir du nom
    const baseSlug = (req.farmName || req.fullName)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Verifier unicite
    let slug = baseSlug || 'ferme';
    let suffix = 1;
    while (await this.prisma.tenant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix++;
    }

    // Mot de passe temporaire
    const tempPassword = 'Bienvenue@' + Math.random().toString(36).slice(-6);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: req.farmName || req.fullName,
          slug,
          email: req.email,
          phone: req.phone,
          status: 'active',
        },
      });

      await tx.exploitation.create({
        data: {
          tenantId: tenant.id,
          name: req.farmName || `Ferme ${req.fullName}`,
          description: req.farmType ? `Type : ${req.farmType}` : null,
        },
      });

      const passwordHash = await bcrypt.hash(tempPassword, 12);
      const names = req.fullName.split(' ');

      const owner = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: req.email,
          passwordHash,
          firstName: names[0] || req.fullName,
          lastName: names.slice(1).join(' ') || '—',
          phone: req.phone,
          role: 'owner',
          isActive: true,
        },
      });

      await tx.demoRequest.update({
        where: { id },
        data: {
          status: 'converted',
          handledAt: new Date(),
        },
      });

      return { tenant, owner };
    });

    return {
      message: 'Client cree avec succes',
      credentials: {
        email: result.owner.email,
        tempPassword,
        tenantSlug: result.tenant.slug,
      },
    };
  }
}