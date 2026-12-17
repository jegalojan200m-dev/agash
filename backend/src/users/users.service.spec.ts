import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      role: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return list of users', async () => {
      const mockUsers = [{ id: '1', email: 'admin@gmail.com' }];
      prismaService.user.findMany.mockResolvedValueOnce(mockUsers);

      const res = await service.findAll();
      expect(res).toEqual(mockUsers);
    });
  });

  describe('findOne', () => {
    it('should return user when found', async () => {
      const mockUser = { id: '1', email: 'admin@gmail.com' };
      prismaService.user.findUnique.mockResolvedValueOnce(mockUser);

      const res = await service.findOne('1');
      expect(res).toEqual(mockUser);
    });

    it('should throw NotFoundException when user not found', async () => {
      prismaService.user.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create new user', async () => {
      prismaService.user.findUnique.mockResolvedValueOnce(null);
      prismaService.role.findUnique.mockResolvedValueOnce({ id: 'r1', name: 'ADMIN' });
      prismaService.user.create.mockResolvedValueOnce({
        id: 'u1',
        email: 'test@gmail.com',
        role: { name: 'ADMIN' },
      });

      const res = await service.create({
        email: 'test@gmail.com',
        password: 'Password@123',
        firstName: 'Test',
        lastName: 'User',
        roleId: 'r1',
      });

      expect(res.email).toBe('test@gmail.com');
    });

    it('should throw ConflictException if email exists', async () => {
      prismaService.user.findUnique.mockResolvedValueOnce({ id: 'u1' });

      await expect(
        service.create({
          email: 'test@gmail.com',
          password: 'Password@123',
          firstName: 'Test',
          lastName: 'User',
          roleId: 'r1',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should throw ForbiddenException if admin attempts to deactivate their own account', async () => {
      prismaService.user.findUnique.mockResolvedValueOnce({ id: 'u1', email: 'admin@gmail.com' });

      await expect(
        service.update('u1', { status: 'INACTIVE' }, 'u1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow another admin to deactivate a user account', async () => {
      prismaService.user.findUnique.mockResolvedValueOnce({ id: 'u2', email: 'user2@gmail.com' });
      prismaService.user.update.mockResolvedValueOnce({ id: 'u2', status: 'INACTIVE' });

      const res = await service.update('u2', { status: 'INACTIVE' }, 'u1');
      expect(res.status).toBe('INACTIVE');
    });
  });
});
