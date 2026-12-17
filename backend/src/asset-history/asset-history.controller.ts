import { Controller, Get, Param, Query } from '@nestjs/common';
import { AssetHistoryService } from './asset-history.service';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';

@ApiTags('Asset History')
@Controller('asset-history')
export class AssetHistoryController {
  constructor(private readonly assetHistoryService: AssetHistoryService) {}

  @Get()
  @ApiOperation({ summary: 'List audit timeline of asset events' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Audit history records' })
  findAll(@Query('limit') limit?: number) {
    return this.assetHistoryService.findAll(limit ? Number(limit) : 50);
  }

  @Get(':assetId')
  @ApiOperation({ summary: 'Get history timeline for a specific asset' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Asset audit timeline' })
  findByAsset(@Param('assetId') assetId: string, @Query('limit') limit?: number) {
    return this.assetHistoryService.findByAsset(assetId, limit ? Number(limit) : undefined);
  }
}