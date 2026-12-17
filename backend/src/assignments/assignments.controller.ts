import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { AssignmentQueryDto } from './dto/assignment-query.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Assignments')
@Controller('assignments')
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  @Get()
  @ApiOperation({ summary: 'List active and past asset assignments' })
  @ApiResponse({ status: 200, description: 'Paginated list of assignments' })
  findAll(@Query() query: AssignmentQueryDto) {
    return this.assignmentsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single assignment by ID' })
  @ApiResponse({ status: 200, description: 'Assignment details' })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  findOne(@Param('id') id: string) {
    return this.assignmentsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Assign an available asset to an active employee' })
  @ApiResponse({ status: 201, description: 'Asset assigned successfully' })
  @ApiResponse({ status: 400, description: 'Invalid payload or employee inactive' })
  @ApiResponse({ status: 404, description: 'Asset or employee not found' })
  @ApiResponse({ status: 409, description: 'Asset is not available for assignment' })
  create(@Body() data: CreateAssignmentDto, @Req() req: any) {
    const userId = req.user?.sub;
    return this.assignmentsService.create(data, userId);
  }
}
