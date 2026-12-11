import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DemoRequestDto } from '../auth/dto/demo-request.dto';

@Injectable()
export class DemoRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: DemoRequestDto) {
    const request = await this.prisma.demoRequest.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        farmName: dto.farmName,
        farmType: dto.farmType,
        message: dto.message,
      },
    });

    return {
      message: 'Votre demande a bien ete enregistree. Nous vous contacterons sous 48h.',
      received: true,
      id: request.id,
    };
  }
}