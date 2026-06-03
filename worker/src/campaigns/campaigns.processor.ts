import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma.service';

@Processor('campaigns')
export class CampaignsProcessor extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job): Promise<void> {
    const { campaignId, jobId, userId } = job.data;

    await this.prisma.campaignJob.update({
      where: { id: jobId },
      data: { status: 'processing', attempts: { increment: 1 } },
    });

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));

      await this.prisma.campaignJob.update({
        where: { id: jobId },
        data: { status: 'sent' },
      });

      console.log(`[Worker] ✅ jobId: ${jobId} sent`);
    } catch (err) {
      await this.prisma.campaignJob.update({
        where: { id: jobId },
        data: { status: 'failed', error: err.message },
      });

      // Notify n8n about the failure
      await this.notifyN8n({ campaignId, jobId, userId, error: err.message });

      throw err;
    }
  }

  private async notifyN8n(payload: object) {
    try {
      const url = process.env.N8N_WEBHOOK_URL;
      if (!url) return;

      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      console.log('[Worker] n8n notified of failure');
    } catch (e) {
      console.error('[Worker] Failed to notify n8n:', e.message);
    }
  }
}
