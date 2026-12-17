'use client';

import { useState, useEffect, useCallback } from 'react';
import { assignmentsService } from '../../../services/assignments/assignments.service';
import { assetsService } from '../../../services/assets/assets.service';
import { employeesService } from '../../../services/employees/employees.service';
import { returnsService } from '../../../services/returns/returns.service';
import {
  AssetAssignment,
  AssignmentQuery,
  CreateAssignmentPayload,
  CreateReturnPayload,
} from '../../../types/assignment.types';
import { Asset, AssetCondition } from '../../../types/asset.types';
import { Employee } from '../../../types/employee.types';
import { categoriesService } from '../../../services/categories/categories.service';
import { AssetCategory } from '../../../types/category.types';

export function useAssignmentsPage() {
  const [assignments, setAssignments] = useState<AssetAssignment[]>([]);
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination & Filtering
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'RETURNED' | ''>('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');

  // Modals
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState<AssetAssignment | null>(null);

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query: AssignmentQuery = { page, limit };
      if (statusFilter) query.status = statusFilter;
      if (search.trim()) query.search = search.trim();

      const res = await assignmentsService.getAssignments(query);
      let items = res.items;
      if (categoryId) {
        items = items.filter((a) => a.asset?.categoryId === categoryId);
      }
      setAssignments(items);
      setTotal(categoryId ? items.length : res.total);
      setTotalPages(categoryId ? Math.ceil(items.length / limit) || 1 : res.totalPages);
    } catch (err: any) {
      setError(err?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, search, categoryId]);

  const loadDependencies = useCallback(async () => {
    try {
      const [assetsRes, empRes, catsRes] = await Promise.all([
        assetsService.getAssets({ limit: 100, status: 'AVAILABLE' }),
        employeesService.getEmployees({ limit: 100, status: 'ACTIVE', sortBy: 'employeeCode', sortOrder: 'asc' }),
        categoriesService.getCategories(),
      ]);
      setAvailableAssets(assetsRes.items);
      const sortedEmps = [...empRes.items].sort((a, b) => {
        const numA = parseInt(a.employeeCode?.replace(/\D/g, '') || '0', 10);
        const numB = parseInt(b.employeeCode?.replace(/\D/g, '') || '0', 10);
        return numA - numB;
      });
      setEmployees(sortedEmps);
      setCategories(catsRes || []);
    } catch (err: any) {
      console.error('Failed to load dependency items for assignment', err);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  useEffect(() => {
    loadDependencies();
  }, [loadDependencies]);

  const handleCreateAssignment = async (payload: CreateAssignmentPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await assignmentsService.createAssignment(payload);
      setIsAssignOpen(false);
      await Promise.all([loadAssignments(), loadDependencies()]);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to assign asset');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleProcessReturn = async (payload: CreateReturnPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await returnsService.processReturn(payload);
      setIsReturnOpen(false);
      setActiveAssignment(null);
      await Promise.all([loadAssignments(), loadDependencies()]);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to process asset return');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  return {
    assignments,
    availableAssets,
    categories,
    employees,
    loading,
    actionLoading,
    error,
    page,
    totalPages,
    total,
    limit,
    statusFilter,
    search,
    setSearch,
    categoryId,
    setCategoryId,
    isAssignOpen,
    isReturnOpen,
    activeAssignment,
    setPage,
    setStatusFilter,
    setIsAssignOpen,
    setIsReturnOpen,
    setActiveAssignment,
    handleCreateAssignment,
    handleProcessReturn,
    setError,
    reload: loadAssignments,
  };
}
