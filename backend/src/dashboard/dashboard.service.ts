import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AssetStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [
      totalAssets,
      availableAssets,
      assignedAssets,
      damagedAssets,
      underRepairAssets,
      lostAssets,
      retiredAssets,
      totalEmployees,
      activeEmployees,
      totalCategories,
      activeAssignments,
      categoriesWithCount,
      recentAssignments,
      recentActivity,
    ] = await Promise.all([
      this.prisma.asset.count(),
      this.prisma.asset.count({ where: { status: AssetStatus.AVAILABLE } }),
      this.prisma.asset.count({ where: { status: AssetStatus.ASSIGNED } }),
      this.prisma.asset.count({ where: { status: AssetStatus.DAMAGED } }),
      this.prisma.asset.count({ where: { status: AssetStatus.UNDER_REPAIR } }),
      this.prisma.asset.count({ where: { status: AssetStatus.LOST } }),
      this.prisma.asset.count({ where: { status: AssetStatus.RETIRED } }),
      this.prisma.employee.count(),
      this.prisma.employee.count({ where: { status: 'ACTIVE' } }),
      this.prisma.assetCategory.count(),
      this.prisma.assetAssignment.count({ where: { status: 'ACTIVE' } }),
      this.prisma.assetCategory.findMany({
        select: {
          id: true,
          name: true,
          _count: {
            select: { assets: true },
          },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.assetAssignment.findMany({
        take: 5,
        orderBy: { assignedAt: 'desc' },
        include: {
          asset: {
            select: { id: true, assetCode: true, name: true, brand: true, model: true },
          },
          employee: {
            select: { id: true, employeeCode: true, firstName: true, lastName: true, department: true },
          },
        },
      }),
      this.prisma.assetHistory.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          asset: {
            select: { id: true, assetCode: true, name: true },
          },
          performedBy: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
        },
      }),
    ]);

    const assetsByCategory = categoriesWithCount.map((c) => ({
      categoryId: c.id,
      categoryName: c.name,
      count: c._count.assets,
    }));

    const assetsByStatus = {
      [AssetStatus.AVAILABLE]: availableAssets,
      [AssetStatus.ASSIGNED]: assignedAssets,
      [AssetStatus.DAMAGED]: damagedAssets,
      [AssetStatus.UNDER_REPAIR]: underRepairAssets,
      [AssetStatus.LOST]: lostAssets,
      [AssetStatus.RETIRED]: retiredAssets,
    };

    return {
      summary: {
        totalAssets,
        availableAssets,
        assignedAssets,
        damagedAssets,
        underRepairAssets,
        lostAssets,
        retiredAssets,
        totalEmployees,
        activeEmployees,
        totalCategories,
        activeAssignments,
      },
      assetsByStatus,
      assetsByCategory,
      recentAssignments,
      recentActivity,
    };
  }
}