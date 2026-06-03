import { IsString, IsArray, IsObject } from 'class-validator';

export class CreateFlowDto {
  @IsString()
  name: string;

  @IsArray()
  steps: any[];

  @IsArray()
  connections: any[];
}
