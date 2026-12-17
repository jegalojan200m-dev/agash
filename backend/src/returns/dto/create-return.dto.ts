import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AssetCondition } from '@prisma/client';

export class CreateReturnDto {
  @ApiProperty({ example: '<assignment-uuid>', description: 'UUID of the active assignment being returned' })
  @IsNotEmpty()
  @IsString()
  assignmentId: string;

  @ApiPropertyOptional({ example: '2026-10-20T09:15:00.000Z' })
  @IsOptional()
  @IsString()
  returnedAt?: string;

  @ApiProperty({ enum: AssetCondition, example: AssetCondition.GOOD, description: 'Condition of the asset upon return' })
  @IsNotEmpty()
  @IsEnum(AssetCondition)
  condition: AssetCondition;

  @ApiPropertyOptional({ example: 'Returned during employee device upgrade' })
  @IsOptional()
  @IsString()
  notes?: string;
}
