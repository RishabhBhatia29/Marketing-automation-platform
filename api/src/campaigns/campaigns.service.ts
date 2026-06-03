import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { SegmentsService } from '../segments/segments.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly segmentsService: SegmentsService,
    @InjectQueue('campaigns') private readonly campaignsQueue: Queue,
  ) {}

  async create(dto: CreateCampaignDto) {
    return this.prisma.campaign.create({
      data: {
        name: dto.name,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
        status: 'pending',
      },
    });
  }

  async start(campaignId: number) {
    // 1. Get matching user IDs from segment
    const userIds = await this.segmentsService.resolveUsers(campaignId);

    if (userIds.length === 0) {
      return { message: 'No users matched segment filters', jobsCreated: 0 };
    }

    // 2. Create one CampaignJob per user
    const jobs = await Promise.all(
      userIds.map((userId) =>
        this.prisma.campaignJob.create({
          data: { campaignId, userId, status: 'pending' },
        }),
      ),
    );

    // 3. Enqueue one BullMQ job per user
    await Promise.all(
      jobs.map((job, idx) =>
        this.campaignsQueue.add('send-campaign', {
          campaignId,
          jobId: job.id,
          userId: userIds[idx],
        }),
      ),
    );

    // 4. Update campaign status
    await this.prisma.campaign.update({
      where: { id: campaignId },
      data: { status: 'running' },
    });

    console.log(
      `[Campaign ${campaignId}] Started — ${jobs.length} jobs enqueued`,
    );
    return { message: 'Campaign started', jobsCreated: jobs.length };
  }

  async findAll() {
    return this.prisma.campaign.findMany({ include: { jobs: true } });
  }

  async getJobs(campaignId: number) {
    return this.prisma.campaignJob.findMany({
      where: { campaignId },
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
