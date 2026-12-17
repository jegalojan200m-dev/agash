import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ResolveActionDto {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  MARK_DAMAGED = 'MARK_DAMAGED',
  MARK_LOST = 'MARK_LOST',
  SEND_REPAIR = 'SEND_REPAIR',
  CLOSE = 'CLOSE',
}

export class ResolveRequestDto {
  @ApiProperty({ enum: ResolveActionDto })
  @IsNotEmpty()
  @IsEnum(ResolveActionDto)
  action: ResolveActionDto;

  @ApiPropertyOptional({ example: '<asset-uuid>', description: 'Available asset to assign as new or replacement' })
  @IsOptional()
  @IsString()
  replacementAssetId?: string;

  @ApiPropertyOptional({ example: 'Approved and allocated monitor from storage depot' })
  @IsOptional()
  @IsString()
  adminNotes?: string;
}
