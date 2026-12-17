import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssetRequestDto, RequestTypeDto } from './dto/create-asset-request.dto';
import { ResolveRequestDto, ResolveActionDto } from './dto/resolve-request.dto';
import { AssetStatus, AssetCondition } from '@prisma/client';

@Injectable()
export class AssetRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAssetRequestDto, user?: any) {
    let employeeId = dto.employeeId;

    if (!employeeId) {
      const email = dto.employeeEmail || user?.email || 'agash@company.com';
      const normalized = email.toLowerCase().trim();
      const username = normalized.split('@')[0];

      const emp = await this.prisma.employee.findFirst({
        where: {
          OR: [
            { email: { equals: normalized, mode: 'insensitive' } },
            { email: { startsWith: username + '@', mode: 'insensitive' } },
            { firstName: { equals: 'Agash', mode: 'insensitive' } },
          ],
        },
      });

      if (!emp) {
        throw new NotFoundException(`No employee profile found for ${email}`);
      }
      employeeId = emp.id;
    }

    if (dto.type === RequestTypeDto.NEW_ASSET && !dto.categoryId) {
      throw new BadRequestException('Category is required when requesting a new asset');
    }

    if (
      (dto.type === RequestTypeDto.DAMAGED_REPORT || dto.type === RequestTypeDto.LOST_REPORT) &&
      !dto.assetId
    ) {
      throw new BadRequestException('Asset is required when reporting damage or loss');
    }

    const newRequest = await (this.prisma as any).assetRequest.create({
      data: {
        type: dto.type,
        employeeId,
        categoryId: dto.categoryId || undefined,
        assetId: dto.assetId || undefined,
        reason: dto.reason,
        status: 'PENDING',
      },
      include: {
        employee: true,
        category: true,
        asset: true,
      },
    });

    if (dto.type === RequestTypeDto.DAMAGED_REPORT && dto.assetId) {
      const asset = await this.prisma.asset.findUnique({ where: { id: dto.assetId } });
      if (asset) {
        await this.prisma.asset.update({
          where: { id: dto.assetId },
          data: {
            condition: AssetCondition.DAMAGED,
            status: AssetStatus.DAMAGED,
          },
        });
        await this.prisma.assetHistory.create({
          data: {
            assetId: dto.assetId,
            action: 'INCIDENT_REPORTED',
            previousStatus: asset.status,
            newStatus: AssetStatus.DAMAGED,
            performedById: user?.id,
            description: `Employee incident report: marked DAMAGED. Reason: ${dto.reason}`,
          },
        });
      }
    }

    if (dto.type === RequestTypeDto.LOST_REPORT && dto.assetId) {
      const asset = await this.prisma.asset.findUnique({ where: { id: dto.assetId } });
      if (asset) {
        await this.prisma.asset.update({
          where: { id: dto.assetId },
          data: {
            status: AssetStatus.LOST,
          },
        });
        await this.prisma.assetHistory.create({
          data: {
            assetId: dto.assetId,
            action: 'INCIDENT_REPORTED',
            previousStatus: asset.status,
            newStatus: AssetStatus.LOST,
            performedById: user?.id,
            description: `Employee incident report: marked LOST. Reason: ${dto.reason}`,
          },
        });
      }
    }

    return newRequest;
  }

  async findAll(query?: { status?: string; type?: string; employeeId?: string }) {
    const where: any = {};
    if (query?.status) where.status = query.status;
    if (query?.type) where.type = query.type;
    if (query?.employeeId) where.employeeId = query.employeeId;

    return (this.prisma as any).assetRequest.findMany({
      where,
      include: {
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
        category: true,
        asset: {
          include: { category: true },
        },
        resolvedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByEmployee(emailOrId: string) {
    const normalized = emailOrId.toLowerCase().trim();
    const username = normalized.split('@')[0];

    const emp = await this.prisma.employee.findFirst({
      where: {
        OR: [
          { id: emailOrId },
          { email: { equals: normalized, mode: 'insensitive' } },
          { email: { startsWith: username + '@', mode: 'insensitive' } },
          { firstName: { equals: 'Agash', mode: 'insensitive' } },
        ],
      },
    });

    if (!emp) return [];

    return (this.prisma as any).assetRequest.findMany({
      where: { employeeId: emp.id },
      include: {
        category: true,
        asset: {
          include: { category: true },
        },
        resolvedBy: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async resolve(id: string, dto: ResolveRequestDto, userId?: string) {
    const request = await (this.prisma as any).assetRequest.findUnique({
      where: { id },
      include: { employee: true, asset: { include: { category: true } }, category: true },
    });

    if (!request) {
      throw new NotFoundException(`Request with ID "${id}" not found`);
    }

    return this.prisma.$transaction(async (tx) => {
      let finalStatus = 'RESOLVED';

      // 1. Handling NEW_ASSET Approval / Rejection
      if (request.type === RequestTypeDto.NEW_ASSET) {
        if (dto.action === ResolveActionDto.REJECT) {
          finalStatus = 'REJECTED';
        } else {
          finalStatus = 'APPROVED';
          if (dto.replacementAssetId) {
            const assetToAssign = await tx.asset.findUnique({
              where: { id: dto.replacementAssetId },
            });
            if (!assetToAssign) {
              throw new NotFoundException(`Asset "${dto.replacementAssetId}" not found`);
            }

            await tx.asset.update({
              where: { id: dto.replacementAssetId },
              data: { status: AssetStatus.ASSIGNED },
            });

            await tx.assetAssignment.create({
              data: {
                assetId: dto.replacementAssetId,
                employeeId: request.employeeId,
                assignedById: userId,
                status: 'ACTIVE',
                notes: `Fulfilled via Employee Asset Request #${request.id.slice(0, 8)}`,
              },
            });

            await tx.assetHistory.create({
              data: {
                assetId: dto.replacementAssetId,
                action: 'ASSIGNED',
                previousStatus: assetToAssign.status,
                newStatus: AssetStatus.ASSIGNED,
                performedById: userId,
                description: `Assigned to ${request.employee.firstName} ${request.employee.lastName} following approved request`,
              },
            });
          }
        }
      }

      // 2. Handling DAMAGED / LOST / REPAIR tickets
      if (
        request.type === RequestTypeDto.DAMAGED_REPORT ||
        request.type === RequestTypeDto.LOST_REPORT
      ) {
        if (dto.action === ResolveActionDto.REJECT) {
          finalStatus = 'REJECTED';
          if (request.assetId) {
            await tx.asset.update({
              where: { id: request.assetId },
              data: {
                status: AssetStatus.ASSIGNED,
                condition: AssetCondition.GOOD,
              },
            });
            await tx.assetHistory.create({
              data: {
                assetId: request.assetId,
                action: 'STATUS_CHANGED',
                previousStatus: request.asset?.status || AssetStatus.DAMAGED,
                newStatus: AssetStatus.ASSIGNED,
                performedById: userId,
                description: `Ticket #${request.id.slice(0, 8)} rejected: restored to ASSIGNED status. Notes: ${dto.adminNotes || 'Incident report rejected by admin'}`,
              },
            });
          }
        } else {
          finalStatus = 'RESOLVED';
          const targetStatus =
            dto.action === ResolveActionDto.MARK_DAMAGED
              ? AssetStatus.DAMAGED
              : dto.action === ResolveActionDto.MARK_LOST
              ? AssetStatus.LOST
              : dto.action === ResolveActionDto.SEND_REPAIR
              ? AssetStatus.UNDER_REPAIR
              : AssetStatus.DAMAGED;

          const returnCond =
            dto.action === ResolveActionDto.MARK_DAMAGED
              ? AssetCondition.DAMAGED
              : AssetCondition.FAIR;

          if (request.assetId) {
            await tx.asset.update({
              where: { id: request.assetId },
              data: {
                status: targetStatus,
                ...(dto.action === ResolveActionDto.MARK_DAMAGED ? { condition: AssetCondition.DAMAGED } : {}),
              },
            });

            // Close active custody assignment
            await tx.assetAssignment.updateMany({
              where: { assetId: request.assetId, status: 'ACTIVE' },
              data: {
                status: 'RETURNED',
                returnedAt: new Date(),
                returnCondition: returnCond,
                notes: `Incident Ticket Action: Marked ${targetStatus} (${dto.adminNotes || request.reason || 'Reported by employee'})`,
              },
            });

            await tx.assetHistory.create({
              data: {
                assetId: request.assetId,
                action: 'STATUS_CHANGED',
                previousStatus: AssetStatus.ASSIGNED,
                newStatus: targetStatus,
                performedById: userId,
                description: `Ticket #${request.id.slice(0, 8)} resolved: marked ${targetStatus}. Notes: ${dto.adminNotes || 'None'}`,
              },
            });
          }

          // If a replacement asset is provided, assign it right away
          if (dto.replacementAssetId) {
            const repl = await tx.asset.findUnique({
              where: { id: dto.replacementAssetId },
            });
            if (repl) {
              await tx.asset.update({
                where: { id: dto.replacementAssetId },
                data: { status: AssetStatus.ASSIGNED },
              });

              await tx.assetAssignment.create({
                data: {
                  assetId: dto.replacementAssetId,
                  employeeId: request.employeeId,
                  assignedById: userId,
                  status: 'ACTIVE',
                  notes: `Replacement equipment issued for ticket #${request.id.slice(0, 8)}`,
                },
              });

              await tx.assetHistory.create({
                data: {
                  assetId: dto.replacementAssetId,
                  action: 'ASSIGNED',
                  previousStatus: repl.status,
                  newStatus: AssetStatus.ASSIGNED,
                  performedById: userId,
                  description: `Assigned as replacement to ${request.employee.firstName} ${request.employee.lastName}`,
                },
              });
            }
          }
        }
      }

      return (tx as any).assetRequest.update({
        where: { id },
        data: {
          status: finalStatus,
          adminNotes: dto.adminNotes,
          resolvedById: userId,
          resolvedAt: new Date(),
          replacementAssetId: dto.replacementAssetId || undefined,
        },
        include: {
          employee: true,
          category: true,
          asset: true,
          resolvedBy: true,
        },
      });
    });
  }
}
