import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSegmentDto } from './dto/create-segment.dto';

@Injectable()
export class SegmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSegmentDto) {
    const db: any = this.prisma;

    return db.audienceSegment.create({
      data: {
        campaignId: dto.campaignId,
        filters: dto.filters,
      },
    });
  }

  // Core method: resolve filters → matching users
  async resolveUsers(campaignId: number): Promise<number[]> {
    const db: any = this.prisma;

    const segment = await db.audienceSegment.findUnique({
      where: { campaignId },
    });

    if (!segment) return [];

    const filters = segment.filters as Record<string, any>;
    const where: any = {};

    // Filter by country
    if (filters.country) {
      where.country = filters.country;
    }

    // Filter by signup age (signed up more than X days ago)
    if (filters.signupDaysBefore) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - filters.signupDaysBefore);
      where.signupDate = { lte: cutoff };
    }

    const users = await db.user.findMany({
      where,
      select: { id: true },
    });

    return users.map((u) => u.id);
  }
}
