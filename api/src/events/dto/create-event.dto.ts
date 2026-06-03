import { IsString, IsInt, IsOptional, IsObject, IsIn } from 'class-validator';

export class CreateEventDto {
  @IsIn(['email_opened', 'link_clicked', 'bounced', 'unsubscribed'])
  type: string;

  @IsInt()
  userId: number;

  @IsInt()
  campaignId: number;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
