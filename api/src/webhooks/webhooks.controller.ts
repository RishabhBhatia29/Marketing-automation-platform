import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly prisma: PrismaService) {}

  // n8n calls this for the daily scheduler
  @Get('campaigns/due')
  async getDueCampaigns() {
    const now = new Date();
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const campaigns = await this.prisma.campaign.findMany({
      where: {
        status: 'pending',
        scheduledAt: { lte: todayEnd },
      },
    });

    return campaigns;
  }

  // Worker calls this when a job fails
  @Post('job-failure')
  async handleJobFailure(@Body() body: any) {
    console.log('[Webhook] Job failure received:', body);
    // n8n will pick this up via its own webhook trigger
    // This endpoint just acknowledges receipt
    return { received: true, ...body };
  }
}
