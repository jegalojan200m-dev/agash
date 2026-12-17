import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AssetQueryDto } from './dto/asset-query.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Assets')
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get()
  @ApiOperation({ summary: 'List assets with pagination, search and filters' })
  @ApiResponse({ status: 200, description: 'Paginated assets list' })
  findAll(@Query() query: AssetQueryDto) {
    return this.assetsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single asset with category and current assignment' })
  @ApiResponse({ status: 200, description: 'Asset details' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  findOne(@Param('id') id: string) {
    return this.assetsService.findOne(id);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Return chronological asset history timeline' })
  @ApiResponse({ status: 200, description: 'Asset history records' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  getHistory(@Param('id') id: string) {
    return this.assetsService.getHistory(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Register a new asset (Admin only)' })
  @ApiResponse({ status: 201, description: 'Asset created' })
  @ApiResponse({ status: 409, description: 'Asset code or serial number already exists' })
  create(@Body() data: CreateAssetDto, @Req() req: any) {
    const userId = req.user?.sub;
    return this.assetsService.create(data, userId);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update editable asset fields and status (Admin only)' })
  @ApiResponse({ status: 200, description: 'Asset updated' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  update(
    @Param('id') id: string,
    @Body() data: UpdateAssetDto,
    @Req() req: any,
  ) {
    const userId = req.user?.sub;
    return this.assetsService.update(id, data, userId);
  }

}
