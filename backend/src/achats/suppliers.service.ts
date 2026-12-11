import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.supplier.findMany({
      where: { exploitation: { tenantId } },
      include: { _count: { select: { purchaseOrders: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateSupplierDto, tenantId: string) {
    const exp = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exp) throw new NotFoundException('Exploitation introuvable');

    return this.prisma.supplier.create({
      data: {
        exploitationId: dto.exploitationId,
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        category: dto.category,
        notes: dto.notes,
      },
    });
  }

  async update(id: string, dto: UpdateSupplierDto, tenantId: string) {
    const sup = await this.prisma.supplier.findFirst({
      where: { id, exploitation: { tenantId } },
    });
    if (!sup) throw new NotFoundException('Fournisseur introuvable');

    return this.prisma.supplier.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }
}