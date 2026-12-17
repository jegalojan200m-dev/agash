import { Prisma } from '@prisma/client';

export const defaultAssetSelect: Prisma.AssetSelect = {
  id: true,
  assetCode: true,
  name: true,
  serialNumber: true,
  brand: true,
  model: true,
  status: true,
  condition: true,
  purchaseDate: true,
  purchasePrice: true,
  warrantyExpiryDate: true,
  notes: true,
  categoryId: true,
  category: {
    select: {
      id: true,
      name: true,
      description: true,
    },
  },
  assignments: {
    where: { status: 'ACTIVE' },
    take: 1,
    select: {
      id: true,
      employeeId: true,
      assignedAt: true,
      status: true,
      notes: true,
      employee: {
        select: {
          id: true,
          employeeCode: true,
          firstName: true,
          lastName: true,
          email: true,
          department: true,
          designation: true,
        },
      },
    },
  },
  createdAt: true,
  updatedAt: true,
};
