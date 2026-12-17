import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { AssignmentQueryDto } from './dto/assignment-query.dto';
import { AssetStatus, EmployeeStatus } from '@prisma/client';

@Injectable()
export class AssignmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query?: AssignmentQueryDto) {
    const page = Math.max(1, query?.page || 1);
    const limit = Math.min(100, Math.max(1, query?.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query?.status) {
      where.status = query.status;
    }

    if (query?.assetId) {
      where.assetId = query.assetId;
    }

    if (query?.employeeId) {
      where.employeeId = query.employeeId;
    }

    if (query?.search) {
      const search = query.search.trim();
      where.OR = [
        { asset: { assetCode: { contains: search, mode: 'insensitive' } } },
        { asset: { name: { contains: search, mode: 'insensitive' } } },
        { employee: { employeeCode: { contains: search, mode: 'insensitive' } } },
        { employee: { firstName: { contains: search, mode: 'insensitive' } } },
        { employee: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.assetAssignment.count({ where }),
      this.prisma.assetAssignment.findMany({
        where,
        skip,
        take: limit,
        include: {
          asset: {
            select: {
              id: true,
              assetCode: true,
              name: true,
              brand: true,
              model: true,
              serialNumber: true,
              status: true,
              condition: true,
              category: { select: { id: true, name: true } },
            },
          },
          employee: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
              email: true,
              department: true,
              designation: true,
              status: true,
            },
          },
          assignedBy: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy:
          query?.status === 'RETURNED'
            ? [{ returnedAt: 'desc' }, { updatedAt: 'desc' }]
            : [{ assignedAt: 'desc' }, { createdAt: 'desc' }],
      }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const assignment = await this.prisma.assetAssignment.findUnique({
      where: { id },
      include: {
        asset: {
          include: {
            category: true,
          },
        },
        employee: true,
        assignedBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });

    if (!assignment) {
      throw new NotFoundException(`Assignment with ID "${id}" not found`);
    }

    return assignment;
  }

  async create(data: CreateAssignmentDto, userId?: string) {
    // 1. Verify employee state
    const employee = await this.prisma.employee.findUnique({
      where: { id: data.employeeId },
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID "${data.employeeId}" not found`);
    }
    if (employee.status !== EmployeeStatus.ACTIVE) {
      throw new BadRequestException(
        `Employee "${employee.firstName} ${employee.lastName}" (${employee.employeeCode}) is INACTIVE and cannot receive asset assignments`,
      );
    }

    // 2. Verify asset existence and status
    const asset = await this.prisma.asset.findUnique({
      where: { id: data.assetId },
      include: {
        assignments: {
          where: { status: 'ACTIVE' },
        },
      },
    });
    if (!asset) {
      throw new NotFoundException(`Asset with ID "${data.assetId}" not found`);
    }

    if (asset.status === AssetStatus.RETIRED || asset.status === AssetStatus.LOST) {
      throw new ConflictException(
        `Asset ${asset.assetCode} (${asset.name}) is currently ${asset.status} and cannot be assigned.`,
      );
    }

    if (asset.assignments && asset.assignments.length > 0) {
      throw new ConflictException(
        `Asset ${asset.assetCode} already has an active assignment and cannot be assigned again.`,
      );
    }

    const assignedDate = data.assignedAt ? new Date(data.assignedAt) : new Date();

    // 3. Perform the three database writes in one transaction
    return this.prisma.$transaction(async (tx) => {
      const assignment = await tx.assetAssignment.create({
        data: {
          assetId: data.assetId,
          employeeId: data.employeeId,
          assignedAt: assignedDate,
          assignedById: userId,
          notes: data.notes,
          status: 'ACTIVE',
        },
        include: {
          asset: {
            include: { category: true },
          },
          employee: true,
        },
      });

      await tx.asset.update({
        where: { id: data.assetId },
        data: {
          status: AssetStatus.ASSIGNED,
        },
      });

      await tx.assetHistory.create({
        data: {
          assetId: data.assetId,
          action: 'ASSIGNED',
          previousStatus: AssetStatus.AVAILABLE,
          newStatus: AssetStatus.ASSIGNED,
          performedById: userId,
          description: `Assigned to ${employee.firstName} ${employee.lastName} (${employee.employeeCode}). Notes: ${data.notes || 'None'}`,
        },
      });

      return assignment;
    });
  }
}
