import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get aggregated dashboard counts, categories, and recent activity' })
  @ApiResponse({ status: 200, description: 'Dashboard summary data' })
  getSummary() {
    return this.dashboardService.getSummary();
  }
}