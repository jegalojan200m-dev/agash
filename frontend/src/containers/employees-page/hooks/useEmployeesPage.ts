'use client';

import { useState, useEffect, useCallback } from 'react';
import { employeesService } from '../../../services/employees/employees.service';
import {
  CreateEmployeePayload,
  Employee,
  EmployeeQuery,
  UpdateEmployeePayload,
} from '../../../types/employee.types';

export function useEmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination & Filtering
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState<string>('');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeEmployee, setActiveEmployee] = useState<Employee | null>(null);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query: EmployeeQuery = {
        page,
        limit,
        sortBy: 'employeeCode',
        sortOrder: 'desc',
      };
      if (search.trim()) query.search = search.trim();
      if (department.trim()) query.department = department.trim();
      if (status) query.status = status as any;

      const res = await employeesService.getEmployees(query);

      // Descending order so last added is on top (e.g. EMP-020, EMP-019... EMP-001)
      const sortedItems = [...res.items].sort((a, b) => {
        const numA = parseInt(a.employeeCode?.replace(/\D/g, '') || '0', 10);
        const numB = parseInt(b.employeeCode?.replace(/\D/g, '') || '0', 10);
        if (numA !== numB) return numB - numA;
        return (b.employeeCode || '').localeCompare(a.employeeCode || '');
      });

      setEmployees(sortedItems);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err: any) {
      setError(err?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, department, status]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleCreateEmployee = async (payload: CreateEmployeePayload) => {
    setActionLoading(true);
    setError(null);
    try {
      const formatted = {
        ...payload,
        employeeCode: (payload.employeeCode || '').trim().toUpperCase(),
      };
      await employeesService.createEmployee(formatted);
      setIsCreateOpen(false);
      await loadEmployees();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to create employee');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateEmployee = async (id: string, payload: UpdateEmployeePayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await employeesService.updateEmployee(id, payload);
      setIsEditOpen(false);
      setActiveEmployee(null);
      await loadEmployees();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to update employee');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEmployee = async () => {
    if (!activeEmployee) return;
    setActionLoading(true);
    setError(null);
    try {
      await employeesService.deleteEmployee(activeEmployee.id);
      setIsDeleteOpen(false);
      setActiveEmployee(null);
      await loadEmployees();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete employee');
    } finally {
      setActionLoading(false);
    }
  };

  return {
    employees,
    loading,
    actionLoading,
    error,
    page,
    totalPages,
    total,
    limit,
    search,
    department,
    status,
    isCreateOpen,
    isEditOpen,
    isDeleteOpen,
    isDetailsOpen,
    activeEmployee,
    setPage,
    setSearch,
    setDepartment,
    setStatus,
    setIsCreateOpen,
    setIsEditOpen,
    setIsDeleteOpen,
    setIsDetailsOpen,
    setActiveEmployee,
    handleCreateEmployee,
    handleUpdateEmployee,
    handleDeleteEmployee,
    setError,
    reload: loadEmployees,
  };
}
