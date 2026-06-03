import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('campaigns')
@UseGuards(JwtAuthGuard, RolesGuard) // applies to ALL routes in this controller
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @Roles('admin', 'marketer') // only these roles can create
  create(@Body() dto: CreateCampaignDto) {
    return this.campaignsService.create(dto);
  }

  @Post(':id/start')
  @Roles('admin', 'marketer') // only these roles can start
  start(@Param('id') id: string) {
    return this.campaignsService.start(Number(id));
  }

  @Get()
  // no @Roles = all authenticated users can read
  findAll() {
    return this.campaignsService.findAll();
  }

  @Get(':id/jobs')
  getJobs(@Param('id') id: string) {
    return this.campaignsService.getJobs(Number(id));
  }
}
