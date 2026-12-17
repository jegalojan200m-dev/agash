import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum RequestTypeDto {
  NEW_ASSET = 'NEW_ASSET',
  DAMAGED_REPORT = 'DAMAGED_REPORT',
  LOST_REPORT = 'LOST_REPORT',
}

export class CreateAssetRequestDto {
  @ApiProperty({ enum: RequestTypeDto, default: RequestTypeDto.NEW_ASSET })
  @IsNotEmpty()
  @IsEnum(RequestTypeDto)
  type: RequestTypeDto;

  @ApiPropertyOptional({ example: '<employee-uuid>' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ example: 'agash@company.com' })
  @IsOptional()
  @IsString()
  employeeEmail?: string;

  @ApiPropertyOptional({ example: '<category-uuid>', description: 'Desired Category for NEW_ASSET' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ example: '<asset-uuid>', description: 'Assigned Asset for DAMAGED or LOST report' })
  @IsOptional()
  @IsString()
  assetId?: string;

  @ApiProperty({ example: 'Need a second monitor for system architecture design' })
  @IsNotEmpty()
  @IsString()
  reason: string;
}
