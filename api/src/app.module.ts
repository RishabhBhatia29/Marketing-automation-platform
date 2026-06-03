import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma/prisma.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { SegmentsModule } from './segments/segments.module';
import { EventsModule } from './events/events.module';
import { AuthModule } from './auth/auth.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { FlowsModule } from './flows/flows.module';


@Module({
  imports: [
    PrismaModule,
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
    CampaignsModule,
    SegmentsModule,
    EventsModule,
    AuthModule,
    WebhooksModule,
    FlowsModule,
  ],
})
export class AppModule {}
