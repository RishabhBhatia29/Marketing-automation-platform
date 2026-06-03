import { IsInt, IsObject } from 'class-validator';

export class CreateSegmentDto {
  @IsInt()
  campaignId: number;

  @IsObject()
  filters: Record<string, any>;
  // Example filters:
  // { "country": "IN" }
  // { "country": "IN", "signupDaysBefore": 90 }
}
