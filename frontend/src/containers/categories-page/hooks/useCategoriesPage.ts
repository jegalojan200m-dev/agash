'use client';

import { useState, useEffect, useCallback } from 'react';
import { categoriesService } from '../../../services/categories/categories.service';
import {
  AssetCategory,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../../../types/category.types';

export function useCategoriesPage() {
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<AssetCategory | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await categoriesService.getCategories();
      setCategories(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreateCategory = async (payload: CreateCategoryPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await categoriesService.createCategory(payload);
      setIsCreateOpen(false);
      await loadCategories();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to create category');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateCategory = async (id: string, payload: UpdateCategoryPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await categoriesService.updateCategory(id, payload);
      setIsEditOpen(false);
      setActiveCategory(null);
      await loadCategories();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to update category');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!activeCategory) return;
    setActionLoading(true);
    setError(null);
    try {
      await categoriesService.deleteCategory(activeCategory.id);
      setIsDeleteOpen(false);
      setActiveCategory(null);
      await loadCategories();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete category');
    } finally {
      setActionLoading(false);
    }
  };

  return {
    categories,
    loading,
    actionLoading,
    error,
    isCreateOpen,
    isEditOpen,
    isDeleteOpen,
    activeCategory,
    setIsCreateOpen,
    setIsEditOpen,
    setIsDeleteOpen,
    setActiveCategory,
    handleCreateCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    setError,
    reload: loadCategories,
  };
}
