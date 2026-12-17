import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AssetStatus } from '@prisma/client';

@Injectable()
export class AssetHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    assetId: string,
    action: string,
    options?: {
      previousStatus?: AssetStatus | null;
      newStatus?: AssetStatus | null;
      performedById?: string;
      description?: string;
    },
  ) {
    return this.prisma.assetHistory.create({
      data: {
        assetId,
        action,
        previousStatus: options?.previousStatus,
        newStatus: options?.newStatus,
        performedById: options?.performedById,
        description: options?.description,
      },
    });
  }

  async findByAsset(assetId: string, limit?: number) {
    const take = limit ? Math.min(100, Math.max(1, limit)) : undefined;
    return this.prisma.assetHistory.findMany({
      where: {
        assetId,
      },
      ...(take ? { take } : {}),
      include: {
        performedBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        asset: {
          select: {
            id: true,
            assetCode: true,
            name: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findAll(limit: number = 50) {
    const take = Math.min(100, Math.max(1, limit || 50));
    return this.prisma.assetHistory.findMany({
      take,
      include: {
        asset: {
          select: {
            id: true,
            assetCode: true,
            name: true,
            status: true,
            category: { select: { id: true, name: true } },
          },
        },
        performedBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}