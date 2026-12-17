import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { AssetCondition, AssetStatus } from '@prisma/client';

@Injectable()
export class ReturnsService {
  constructor(private readonly prisma: PrismaService) {}

  async processReturn(data: CreateReturnDto, userId?: string) {
    // 1. Validate active assignment
    const assignment = await this.prisma.assetAssignment.findUnique({
      where: { id: data.assignmentId },
      include: {
        asset: true,
        employee: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException(
        `Assignment with ID "${data.assignmentId}" not found`,
      );
    }

    if (assignment.status !== 'ACTIVE') {
      throw new BadRequestException(
        `Assignment "${data.assignmentId}" has already been returned at ${assignment.returnedAt?.toISOString() || 'earlier date'}`,
      );
    }

    const returnDate = data.returnedAt ? new Date(data.returnedAt) : new Date();

    // 2. Calculate next asset status based on condition
    let nextStatus: AssetStatus = AssetStatus.AVAILABLE;
    if (data.condition === AssetCondition.DAMAGED) {
      nextStatus = AssetStatus.DAMAGED;
    }

    // 3. Prisma transaction -> PostgreSQL
    return this.prisma.$transaction(async (tx) => {
      // Update assignment
      const updatedAssignment = await tx.assetAssignment.update({
        where: { id: data.assignmentId },
        data: {
          returnedAt: returnDate,
          returnCondition: data.condition as AssetCondition,
          status: 'RETURNED',
          notes: data.notes
            ? `${assignment.notes ? assignment.notes + ' | ' : ''}Return Note: ${data.notes}`
            : assignment.notes,
        },
        include: {
          asset: {
            include: { category: true },
          },
          employee: true,
        },
      });

      // Update asset status and condition
      const updatedAsset = await tx.asset.update({
        where: { id: assignment.assetId },
        data: {
          status: nextStatus,
          condition: data.condition as AssetCondition,
        },
      });

      // Write AssetHistory
      const historyLog = await tx.assetHistory.create({
        data: {
          assetId: assignment.assetId,
          action: 'RETURNED',
          previousStatus: AssetStatus.ASSIGNED,
          newStatus: nextStatus,
          performedById: userId,
          description: `Asset returned by ${assignment.employee.firstName} ${assignment.employee.lastName} (${assignment.employee.employeeCode}) in ${data.condition} condition. Status updated to ${nextStatus}.${data.notes ? ` Notes: ${data.notes}` : ''}`,
        },
      });

      return {
        message: 'Asset returned successfully',
        assignment: updatedAssignment,
        asset: updatedAsset,
        history: historyLog,
      };
    });
  }
}
