import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AssetQueryDto } from './dto/asset-query.dto';
import { defaultAssetSelect } from './asset.select';
import { Prisma, AssetStatus, AssetCondition } from '@prisma/client';

@Injectable()
export class AssetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query?: AssetQueryDto) {
    const page = Math.max(1, query?.page || 1);
    const limit = Math.min(100, Math.max(1, query?.limit || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.AssetWhereInput = {};

    if (query?.status) {
      where.status = query.status as AssetStatus;
    }

    if (query?.condition) {
      where.condition = query.condition as AssetCondition;
    }

    if (query?.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query?.employeeEmail) {
      const email = query.employeeEmail.trim().toLowerCase();
      const username = email.split('@')[0];
      where.assignments = {
        some: {
          status: 'ACTIVE',
          employee: {
            OR: [
              { email: { equals: email, mode: 'insensitive' } },
              { email: { startsWith: username + '@', mode: 'insensitive' } },
            ],
          },
        },
      };
    } else if (query?.employeeId) {
      where.assignments = {
        some: {
          status: 'ACTIVE',
          employeeId: query.employeeId,
        },
      };
    }

    if (query?.search) {
      const search = query.search.trim();
      where.OR = [
        { assetCode: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { serialNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const allowedSortFields = ['assetCode', 'name', 'status', 'purchaseDate', 'createdAt'];
    const sortBy = allowedSortFields.includes(query?.sortBy || '')
      ? query!.sortBy!
      : 'createdAt';
    const sortOrder = query?.sortOrder === 'asc' ? 'asc' : 'desc';

    const orderBy: any[] = [{ [sortBy]: sortOrder }];
    if (sortBy !== 'createdAt') {
      orderBy.push({ createdAt: 'desc' });
    }
    orderBy.push({ id: 'desc' });

    const [
      total,
      rawItems,
      allTotal,
      availableCount,
      assignedCount,
      damagedCount,
      underRepairCount,
    ] = await Promise.all([
      this.prisma.asset.count({ where }),
      this.prisma.asset.findMany({
        where,
        skip,
        take: limit,
        select: defaultAssetSelect,
        orderBy,
      }),
      this.prisma.asset.count(),
      this.prisma.asset.count({ where: { status: AssetStatus.AVAILABLE } }),
      this.prisma.asset.count({ where: { status: AssetStatus.ASSIGNED } }),
      this.prisma.asset.count({ where: { status: AssetStatus.DAMAGED } }),
      this.prisma.asset.count({ where: { status: AssetStatus.UNDER_REPAIR } }),
    ]);

    const mismatched = await this.prisma.asset.findMany({
      where: {
        status: { not: AssetStatus.ASSIGNED },
        assignments: { some: { status: 'ACTIVE' } },
      },
      select: { id: true },
    });
    if (mismatched.length > 0) {
      const ids = mismatched.map((m) => m.id);
      await this.prisma.assetAssignment.updateMany({
        where: { assetId: { in: ids }, status: 'ACTIVE' },
        data: {
          status: 'RETURNED',
          returnedAt: new Date(),
          notes: 'Auto-reconciled: asset not in ASSIGNED status',
        },
      });
    }

    const items = rawItems.map((item: any) => {
      const isAssigned = item.status === AssetStatus.ASSIGNED;
      return {
        ...item,
        assignments: isAssigned ? item.assignments : [],
        currentAssignment: isAssigned ? item.assignments?.[0] || null : null,
      };
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      counts: {
        total: allTotal,
        available: availableCount,
        assigned: assignedCount,
        damaged: damagedCount,
        underRepair: underRepairCount,
        damagedOrRepair: damagedCount + underRepairCount,
      },
    };
  }

  async findOne(id: string) {
    const asset: any = await this.prisma.asset.findUnique({
      where: { id },
      select: {
        ...defaultAssetSelect,
        history: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            performedBy: {
              select: { id: true, email: true, firstName: true, lastName: true },
            },
          },
        },
      },
    });

    if (!asset) {
      throw new NotFoundException(`Asset with ID "${id}" not found`);
    }

    const isAssigned = asset.status === AssetStatus.ASSIGNED;
    return {
      ...asset,
      assignments: isAssigned ? asset.assignments : [],
      currentAssignment: isAssigned ? asset.assignments?.[0] || null : null,
    };
  }

  async create(data: CreateAssetDto, userId?: string) {
    const existingCode = await this.prisma.asset.findUnique({
      where: { assetCode: data.assetCode },
    });
    if (existingCode) {
      throw new ConflictException(
        `Asset with code "${data.assetCode}" already exists`,
      );
    }

    if (data.serialNumber) {
      const existingSerial = await this.prisma.asset.findUnique({
        where: { serialNumber: data.serialNumber },
      });
      if (existingSerial) {
        throw new ConflictException(
          `Asset with serial number "${data.serialNumber}" already exists`,
        );
      }
    }

    const category = await this.prisma.assetCategory.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      throw new NotFoundException(
        `Category with ID "${data.categoryId}" not found`,
      );
    }

    const initialStatus = (data.status as AssetStatus) || AssetStatus.AVAILABLE;
    const initialCondition = (data.condition as AssetCondition) || AssetCondition.GOOD;

    if (data.purchaseDate && data.warrantyExpiryDate) {
      if (new Date(data.warrantyExpiryDate) < new Date(data.purchaseDate)) {
        throw new BadRequestException(
          'Warranty expiry date cannot be earlier than purchase date',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const asset = await tx.asset.create({
        data: {
          assetCode: data.assetCode,
          name: data.name,
          brand: data.brand,
          model: data.model,
          serialNumber: data.serialNumber,
          status: initialStatus,
          condition: initialCondition,
          categoryId: data.categoryId,
          purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
          purchasePrice: data.purchasePrice,
          warrantyExpiryDate: data.warrantyExpiryDate
            ? new Date(data.warrantyExpiryDate)
            : undefined,
          notes: data.notes,
        },
        include: {
          category: {
            select: { id: true, name: true, description: true },
          },
        },
      });

      await tx.assetHistory.create({
        data: {
          assetId: asset.id,
          action: 'REGISTERED',
          previousStatus: null,
          newStatus: initialStatus,
          performedById: userId,
          description: `Asset registered with code ${asset.assetCode} and status ${initialStatus}`,
        },
      });

      return asset;
    });
  }

  async update(id: string, data: UpdateAssetDto, userId?: string) {
    const currentAsset = await this.findOne(id);

    if (data.assetCode && data.assetCode !== currentAsset.assetCode) {
      const existing = await this.prisma.asset.findUnique({
        where: { assetCode: data.assetCode },
      });
      if (existing) {
        throw new ConflictException(
          `Asset code "${data.assetCode}" is already in use`,
        );
      }
    }

    if (data.serialNumber && data.serialNumber !== currentAsset.serialNumber) {
      const existing = await this.prisma.asset.findUnique({
        where: { serialNumber: data.serialNumber },
      });
      if (existing) {
        throw new ConflictException(
          `Serial number "${data.serialNumber}" is already in use`,
        );
      }
    }

    if (data.categoryId && data.categoryId !== currentAsset.categoryId) {
      const category = await this.prisma.assetCategory.findUnique({
        where: { id: data.categoryId },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID "${data.categoryId}" not found`,
        );
      }
    }

    // Business rule: Retired assets cannot be assigned again unless explicitly reactivated
    if (
      currentAsset.status === AssetStatus.RETIRED &&
      data.status &&
      data.status !== AssetStatus.RETIRED &&
      data.status === AssetStatus.ASSIGNED
    ) {
      throw new BadRequestException(
        'Retired assets cannot be directly assigned. Reactivate to AVAILABLE first.',
      );
    }

    const effectivePurchaseDate =
      data.purchaseDate !== undefined
        ? data.purchaseDate
          ? new Date(data.purchaseDate)
          : null
        : currentAsset.purchaseDate
        ? new Date(currentAsset.purchaseDate)
        : null;

    const effectiveWarrantyExpiryDate =
      data.warrantyExpiryDate !== undefined
        ? data.warrantyExpiryDate
          ? new Date(data.warrantyExpiryDate)
          : null
        : currentAsset.warrantyExpiryDate
        ? new Date(currentAsset.warrantyExpiryDate)
        : null;

    if (
      effectivePurchaseDate &&
      effectiveWarrantyExpiryDate &&
      effectiveWarrantyExpiryDate < effectivePurchaseDate
    ) {
      throw new BadRequestException(
        'Warranty expiry date cannot be earlier than purchase date',
      );
    }

    const statusChanged = data.status && data.status !== currentAsset.status;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.asset.update({
        where: { id },
        data: {
          ...(data.assetCode && { assetCode: data.assetCode }),
          ...(data.name && { name: data.name }),
          ...(data.brand !== undefined && { brand: data.brand }),
          ...(data.model !== undefined && { model: data.model }),
          ...(data.serialNumber !== undefined && { serialNumber: data.serialNumber }),
          ...(data.status && { status: data.status as AssetStatus }),
          ...(data.condition && { condition: data.condition as AssetCondition }),
          ...(data.categoryId && { categoryId: data.categoryId }),
          ...(data.purchaseDate !== undefined && {
            purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
          }),
          ...(data.purchasePrice !== undefined && { purchasePrice: data.purchasePrice }),
          ...(data.warrantyExpiryDate !== undefined && {
            warrantyExpiryDate: data.warrantyExpiryDate
              ? new Date(data.warrantyExpiryDate)
              : null,
          }),
          ...(data.notes !== undefined && { notes: data.notes }),
        },
        include: {
          category: {
            select: { id: true, name: true, description: true },
          },
        },
      });

      if (statusChanged) {
        if (currentAsset.status === AssetStatus.ASSIGNED && data.status !== AssetStatus.ASSIGNED) {
          await tx.assetAssignment.updateMany({
            where: { assetId: id, status: 'ACTIVE' },
            data: {
              status: 'RETURNED',
              returnedAt: new Date(),
              returnCondition: (data.condition as AssetCondition) || currentAsset.condition,
              notes: `Auto-returned upon status change to ${data.status}`,
            },
          });
        }

        await tx.assetHistory.create({
          data: {
            assetId: id,
            action: 'STATUS_CHANGED',
            previousStatus: currentAsset.status,
            newStatus: data.status as AssetStatus,
            performedById: userId,
            description: `Status changed from ${currentAsset.status} to ${data.status}`,
          },
        });
      }

      return updated;
    });

    return this.findOne(id);
  }

  async getHistory(assetId: string) {
    await this.findOne(assetId);

    return this.prisma.assetHistory.findMany({
      where: { assetId },
      orderBy: { createdAt: 'desc' },
      include: {
        performedBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });
  }

  async remove(id: string, userId?: string) {
    const asset = await this.findOne(id);

    if (asset.status === AssetStatus.ASSIGNED) {
      throw new ConflictException(
        `Cannot delete asset "${asset.assetCode}" because it is currently ASSIGNED. Return the asset first.`,
      );
    }

    const assignmentCount = await this.prisma.assetAssignment.count({
      where: { assetId: id },
    });

    if (assignmentCount > 0) {
      throw new ConflictException(
        `Cannot delete asset "${asset.assetCode}" because it has historical custody records. In accordance with IT inventory governance, assets with custody history cannot be deleted. Please set its status to RETIRED instead.`,
      );
    }

    return this.prisma.asset.delete({
      where: { id },
    });
  }
}
