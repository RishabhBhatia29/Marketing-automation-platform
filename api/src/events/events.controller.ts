import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('events')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @Roles('admin', 'marketer')
  track(@Body() dto: CreateEventDto) {
    return this.eventsService.track(dto);
  }

  @Get('campaign/:id')
  getByCampaign(@Param('id') id: string) {
    return this.eventsService.getByCampaign(+id);
  }

  @Get('campaign/:id/stats')
  getStats(@Param('id') id: string) {
    return this.eventsService.getStats(+id);
  }
}
