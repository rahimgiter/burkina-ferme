import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.client.findMany({
      where: { exploitation: { tenantId } },
      include: {
        _count: { select: { sales: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string, tenantId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, exploitation: { tenantId } },
      include: {
        sales: {
          orderBy: { date: 'desc' },
          take: 20,
          select: {
            id: true,
            number: true,
            date: true,
            total: true,
            paidAmount: true,
            status: true,
          },
        },
      },
    });
    if (!client) throw new NotFoundException('Client introuvable');
    return client;
  }

  async create(dto: CreateClientDto, tenantId: string) {
    const exploitation = await this.prisma.exploitation.findFirst({
      where: { id: dto.exploitationId, tenantId },
    });
    if (!exploitation) throw new NotFoundException('Exploitation introuvable');

    return this.prisma.client.create({
      data: {
        exploitationId: dto.exploitationId,
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        notes: dto.notes,
      },
    });
  }

  async update(id: string, dto: UpdateClientDto, tenantId: string) {
    await this.findOne(id, tenantId);
    return this.prisma.client.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }
}