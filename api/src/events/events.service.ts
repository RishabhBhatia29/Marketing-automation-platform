import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async track(dto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: {
        type: dto.type,
        userId: dto.userId,
        campaignId: dto.campaignId,
        metadata: dto.metadata ?? {},
      },
    });

    console.log(
      `[Event] ${dto.type} — user: ${dto.userId}, campaign: ${dto.campaignId}`,
    );
    return event;
  }

  async getByCampaign(campaignId: number) {
    return this.prisma.event.findMany({
      where: { campaignId },
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Aggregated stats per campaign
  async getStats(campaignId: number) {
    const events = await this.prisma.event.findMany({
      where: { campaignId },
    });

    const totalJobs = await this.prisma.campaignJob.count({
      where: { campaignId, status: 'sent' },
    });

    const stats = events.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalSent: totalJobs,
      email_opened: stats['email_opened'] ?? 0,
      link_clicked: stats['link_clicked'] ?? 0,
      bounced: stats['bounced'] ?? 0,
      unsubscribed: stats['unsubscribed'] ?? 0,
      openRate:
        totalJobs > 0
          ? `${(((stats['email_opened'] ?? 0) / totalJobs) * 100).toFixed(1)}%`
          : '0%',
    };
  }
}
