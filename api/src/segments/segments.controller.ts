import { Controller, Post, Body } from '@nestjs/common';
import { SegmentsService } from './segments.service';
import { CreateSegmentDto } from './dto/create-segment.dto';

@Controller('segments')
export class SegmentsController {
  constructor(private readonly segmentsService: SegmentsService) {}

  @Post()
  create(@Body() dto: CreateSegmentDto) {
    return this.segmentsService.create(dto);
  }
}
