import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFlowDto } from './dto/create-flow.dto';

@Injectable()
export class FlowsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateFlowDto) {
    return this.prisma.flow.create({ data: dto });
  }

  findAll() {
    return this.prisma.flow.findMany({ orderBy: { updatedAt: 'desc' } });
  }
}
