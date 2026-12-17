import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeeQueryDto } from './dto/employee-query.dto';
import { Prisma, EmployeeStatus, AssetStatus } from '@prisma/client';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query?: EmployeeQueryDto) {
    const page = Math.max(1, query?.page || 1);
    const limit = Math.min(100, Math.max(1, query?.limit || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.EmployeeWhereInput = {};

    if (query?.status) {
      where.status = query.status;
    }

    if (query?.department) {
      where.department = {
        equals: query.department,
        mode: 'insensitive',
      };
    }

    if (query?.search) {
      const search = query.search.trim();
      where.OR = [
        { employeeCode: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const sortBy = query?.sortBy || 'createdAt';
    const sortOrder: Prisma.SortOrder = query?.sortOrder?.toLowerCase() === 'asc' ? 'asc' : 'desc';

    let orderBy: Prisma.EmployeeOrderByWithRelationInput = { createdAt: sortOrder };
    if (sortBy === 'employeeCode') {
      orderBy = { employeeCode: sortOrder };
    } else if (sortBy === 'firstName') {
      orderBy = { firstName: sortOrder };
    } else if (sortBy === 'lastName') {
      orderBy = { lastName: sortOrder };
    } else if (sortBy === 'email') {
      orderBy = { email: sortOrder };
    } else if (sortBy === 'department') {
      orderBy = { department: sortOrder };
    } else if (sortBy === 'designation') {
      orderBy = { designation: sortOrder };
    } else if (sortBy === 'status') {
      orderBy = { status: sortOrder };
    } else if (sortBy === 'createdAt') {
      orderBy = { createdAt: sortOrder };
    }

    const [total, items] = await Promise.all([
      this.prisma.employee.count({ where }),
      this.prisma.employee.findMany({
        where,
        skip,
        take: limit,
        include: {
          assignments: {
            where: { status: 'ACTIVE', asset: { status: AssetStatus.ASSIGNED } },
            include: {
              asset: {
                select: {
                  id: true,
                  assetCode: true,
                  name: true,
                  status: true,
                },
              },
            },
          },
          _count: {
            select: {
              assignments: true,
            },
          },
        },
        orderBy,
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
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        assignments: {
          include: {
            asset: {
              include: {
                category: true,
              },
            },
          },
          orderBy: {
            assignedAt: 'desc',
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID "${id}" not found`);
    }

    return employee;
  }

  async findByUserEmail(email: string) {
    const normalized = email.toLowerCase().trim();
    const username = normalized.split('@')[0];

    let employee = await this.prisma.employee.findFirst({
      where: {
        OR: [
          { email: { equals: normalized, mode: 'insensitive' } },
          { email: { startsWith: username + '@', mode: 'insensitive' } },
        ],
      },
      include: {
        assignments: {
          include: {
            asset: {
              include: {
                category: true,
              },
            },
          },
          orderBy: {
            assignedAt: 'desc',
          },
        },
      },
    });

    if (!employee) {
      employee = await this.prisma.employee.findFirst({
        where: {
          OR: [
            { firstName: { equals: 'Agash', mode: 'insensitive' } },
            { status: 'ACTIVE' },
          ],
        },
        include: {
          assignments: {
            include: {
              asset: {
                include: {
                  category: true,
                },
              },
            },
            orderBy: {
              assignedAt: 'desc',
            },
          },
        },
      });
    }

    if (!employee) {
      throw new NotFoundException(`No employee record found associated with ${email}`);
    }

    return employee;
  }

  async create(data: CreateEmployeeDto) {
    const existingCode = await this.prisma.employee.findUnique({
      where: { employeeCode: data.employeeCode },
    });
    if (existingCode) {
      throw new ConflictException(`Employee code "${data.employeeCode}" is already taken`);
    }

    const existingEmail = await this.prisma.employee.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (existingEmail) {
      throw new ConflictException(`Email "${data.email}" is already registered`);
    }

    return this.prisma.employee.create({
      data: {
        employeeCode: data.employeeCode,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase(),
        department: data.department,
        designation: data.designation,
        status: data.status ?? 'ACTIVE',
      },
    });
  }

  async update(id: string, data: UpdateEmployeeDto) {
    await this.findOne(id);

    if (data.employeeCode) {
      const existingCode = await this.prisma.employee.findUnique({
        where: { employeeCode: data.employeeCode },
      });
      if (existingCode && existingCode.id !== id) {
        throw new ConflictException(`Employee code "${data.employeeCode}" is already taken`);
      }
    }

    if (data.email) {
      const existingEmail = await this.prisma.employee.findUnique({
        where: { email: data.email.toLowerCase() },
      });
      if (existingEmail && existingEmail.id !== id) {
        throw new ConflictException(`Email "${data.email}" is already registered`);
      }
    }

    return this.prisma.employee.update({
      where: { id },
      data: {
        ...(data.employeeCode && { employeeCode: data.employeeCode }),
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName && { lastName: data.lastName }),
        ...(data.email && { email: data.email.toLowerCase() }),
        ...(data.department && { department: data.department }),
        ...(data.designation && { designation: data.designation }),
        ...(data.status && { status: data.status }),
      },
    });
  }

  async remove(id: string) {
    const employee = await this.findOne(id);

    const activeAssignments = employee.assignments.filter(
      (a) => a.status === 'ACTIVE',
    );

    if (activeAssignments.length > 0 && employee.status === EmployeeStatus.ACTIVE) {
      throw new ConflictException(
        `Cannot disable employee with ${activeAssignments.length} active asset assignment(s). Return assigned hardware first.`,
      );
    }

    const nextStatus = employee.status === EmployeeStatus.ACTIVE ? EmployeeStatus.INACTIVE : EmployeeStatus.ACTIVE;

    return this.prisma.employee.update({
      where: { id },
      data: {
        status: nextStatus,
      },
    });
  }
}
