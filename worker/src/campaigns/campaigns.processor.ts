import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma.service';

@Processor('campaigns')
export class CampaignsProcessor extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job): Promise<void> {
    const { campaignId, campaignName, jobId } = job.data;

    console.log(`[Worker] Processing job #${job.id} → DB jobId: ${jobId}`);

    // Mark as processing
    await this.prisma.campaignJob.update({
      where: { id: jobId },
      data: { status: 'processing', attempts: { increment: 1 } },
    });

    try {
      // Simulate sending (replace with real logic later)
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mark as sent
      await this.prisma.campaignJob.update({
        where: { id: jobId },
        data: { status: 'sent' },
      });

      console.log(`[Worker] ✅ Campaign "${campaignName}" sent — jobId: ${jobId}`);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);

      // Mark as failed, store error
      await this.prisma.campaignJob.update({
        where: { id: jobId },
        data: { status: 'failed', error: errorMessage },
      });

      console.error(`[Worker] ❌ Failed jobId: ${jobId} — ${errorMessage}`);
      throw err; // rethrow so BullMQ knows the job failed and can retry
    }
  }
}