import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAssignmentDto {
  @ApiProperty({ example: '<asset-uuid>', description: 'UUID of the asset to assign' })
  @IsNotEmpty()
  @IsString()
  assetId: string;

  @ApiProperty({ example: '<employee-uuid>', description: 'UUID of the recipient employee' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiPropertyOptional({ example: '2026-09-26T10:45:00.000Z' })
  @IsOptional()
  @IsString()
  assignedAt?: string;

  @ApiPropertyOptional({ example: 'Primary work laptop for developer onboarding' })
  @IsOptional()
  @IsString()
  notes?: string;
}
