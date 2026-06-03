import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { CampaignsProcessor } from './campaigns/campaigns.processor';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    BullModule.forRoot({ connection: { host: 'localhost', port: 6379 } }),
    BullModule.registerQueue({ name: 'campaigns' }),
  ],
  providers: [CampaignsProcessor, PrismaService],
})
export class AppModule {}