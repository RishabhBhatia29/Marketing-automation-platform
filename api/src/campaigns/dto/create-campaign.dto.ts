import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  name: string;

  @IsDateString()
  @IsOptional()
  scheduledAt?: string;
}
