import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.assetCategory.findMany({
      include: {
        _count: {
          select: { assets: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.assetCategory.findUnique({
      where: { id },
      include: {
        assets: {
          take: 10,
          select: {
            id: true,
            assetCode: true,
            name: true,
            status: true,
            condition: true,
          },
        },
        _count: {
          select: { assets: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }

    return category;
  }

  async create(data: CreateCategoryDto) {
    const existing = await this.prisma.assetCategory.findUnique({
      where: {
        name: data.name,
      },
    });

    if (existing) {
      throw new ConflictException(
        `Category "${data.name}" already exists`,
      );
    }

    return this.prisma.assetCategory.create({
      data: {
        name: data.name,
        description: data.description,
        active: data.active ?? true,
      },
    });
  }

  async update(id: string, data: UpdateCategoryDto) {
    await this.findOne(id);

    if (data.name) {
      const existing = await this.prisma.assetCategory.findUnique({
        where: {
          name: data.name,
        },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Category "${data.name}" already exists`,
        );
      }
    }

    return this.prisma.assetCategory.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.active !== undefined && { active: data.active }),
      },
    });
  }

  async remove(id: string) {
    const category = await this.findOne(id);
    const newActiveState = !category.active;

    return this.prisma.assetCategory.update({
      where: { id },
      data: {
        active: newActiveState,
      },
    });
  }
}