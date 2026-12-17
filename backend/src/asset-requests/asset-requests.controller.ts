import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { AssetRequestsService } from './asset-requests.service';
import { CreateAssetRequestDto } from './dto/create-asset-request.dto';
import { ResolveRequestDto } from './dto/resolve-request.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Asset Requests & Tickets')
@Controller('asset-requests')
export class AssetRequestsController {
  constructor(private readonly requestsService: AssetRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit an asset request or report damaged/lost asset' })
  @ApiResponse({ status: 201, description: 'Request or ticket created successfully' })
  create(@Body() dto: CreateAssetRequestDto, @Req() req: any) {
    return this.requestsService.create(dto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'List all asset requests and incident tickets (Admin / Asset Manager)' })
  findAll(@Query() query: { status?: string; type?: string; employeeId?: string }) {
    return this.requestsService.findAll(query);
  }

  @Get('my-requests')
  @ApiOperation({ summary: 'List requests and incident tickets for the logged-in employee' })
  findMyRequests(@Query('email') email?: string, @Req() req?: any) {
    const userEmail = email || req?.user?.email || 'agash@company.com';
    return this.requestsService.findByEmployee(userEmail);
  }

  @Patch(':id/resolve')
  @ApiOperation({ summary: 'Resolve/approve an asset request or incident ticket' })
  resolve(
    @Param('id') id: string,
    @Body() dto: ResolveRequestDto,
    @Req() req: any,
  ) {
    return this.requestsService.resolve(id, dto, req.user?.id);
  }
}
