import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AssetStatus, AssetCondition } from '@prisma/client';

export class CreateAssetDto {
  @ApiProperty({ example: 'LAP-0012', description: 'Unique internal company asset code' })
  @IsNotEmpty()
  @IsString()
  assetCode: string;

  @ApiProperty({ example: 'Dell Latitude 5450' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'SN-5450-0012' })
  @IsOptional()
  @IsString()
  serialNumber?: string;

  @ApiPropertyOptional({ example: 'Dell' })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional({ example: 'Latitude 5450' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ example: '<category-uuid>', description: 'Category UUID' })
  @IsNotEmpty()
  @IsString()
  categoryId: string;

  @ApiPropertyOptional({ enum: AssetStatus, default: AssetStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(AssetStatus)
  status?: AssetStatus;

  @ApiPropertyOptional({ enum: AssetCondition, default: AssetCondition.GOOD })
  @IsOptional()
  @IsEnum(AssetCondition)
  condition?: AssetCondition;

  @ApiPropertyOptional({ example: '2026-09-01' })
  @IsOptional()
  @IsString()
  purchaseDate?: string;

  @ApiPropertyOptional({ example: 1250.0 })
  @IsOptional()
  @IsNumber()
  purchasePrice?: number;

  @ApiPropertyOptional({ example: '2029-09-01' })
  @IsOptional()
  @IsString()
  warrantyExpiryDate?: string;

  @ApiPropertyOptional({ example: 'Issued from September procurement batch' })
  @IsOptional()
  @IsString()
  notes?: string;
}
