import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { FlowsService } from './flows.service';
import { CreateFlowDto } from './dto/create-flow.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('flows')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FlowsController {
  constructor(private readonly flowsService: FlowsService) {}

  @Post()
  @Roles('admin', 'marketer')
  create(@Body() dto: CreateFlowDto) {
    return this.flowsService.create(dto);
  }

  @Get()
  findAll() {
    return this.flowsService.findAll();
  }
}
