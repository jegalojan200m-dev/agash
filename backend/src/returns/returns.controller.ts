import { Controller, Post, Body, Req } from '@nestjs/common';
import { ReturnsService } from './returns.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Returns')
@Controller('returns')
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post()
  @ApiOperation({ summary: 'Process an asset return from an active assignment' })
  @ApiResponse({ status: 201, description: 'Asset returned successfully' })
  @ApiResponse({ status: 400, description: 'Assignment already returned or invalid condition' })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  create(@Body() data: CreateReturnDto, @Req() req: any) {
    const userId = req.user?.sub;
    return this.returnsService.processReturn(data, userId);
  }
}
