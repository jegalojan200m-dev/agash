'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { assetsService } from '../../../services/assets/assets.service';
import { categoriesService } from '../../../services/categories/categories.service';
import {
  Asset,
  AssetCounts,
  AssetHistoryItem,
  AssetQuery,
  CreateAssetPayload,
  UpdateAssetPayload,
} from '../../../types/asset.types';
import { AssetCategory } from '../../../types/category.types';
import { authService } from '../../../services/auth/auth.service';
import { UserProfile } from '../../../types/auth.types';

export function useAssetsPage() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return typeof window !== 'undefined' ? authService.getCurrentSessionUser() : null;
  });

  useEffect(() => {
    const sessionUser = authService.getCurrentSessionUser();
    if (sessionUser) {
      setCurrentUser(sessionUser);
    } else {
      authService.getCurrentUser().then(setCurrentUser).catch(() => {});
    }
  }, []);

  const isEmployee = currentUser?.role?.toUpperCase() === 'EMPLOYEE';

  // Global Inventory Counts for Telemetry & Filter Badges
  const [counts, setCounts] = useState<AssetCounts>({
    total: 0,
    available: 0,
    assigned: 0,
    damaged: 0,
    underRepair: 0,
    damagedOrRepair: 0,
  });

  // Pagination & Filtering
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  // Sync state if URL search query parameter changes (e.g. from Header search bar)
  useEffect(() => {
    const q = searchParams.get('search') || '';
    setSearch(q);
    setDebouncedSearch(q);
    setPage(1);
  }, [searchParams]);

  // Debounce search input typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Selected item
  const [activeAsset, setActiveAsset] = useState<Asset | null>(null);
  const [historyItems, setHistoryItems] = useState<AssetHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Fetch categories
  const loadCategories = useCallback(async () => {
    try {
      const data = await categoriesService.getCategories();
      setCategories(data);
    } catch (err: any) {
      console.error('Failed to load categories', err);
    }
  }, []);

  // Fetch assets list
  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query: AssetQuery = {
        page,
        limit,
      };
      if (isEmployee && currentUser?.email) {
        query.employeeEmail = currentUser.email;
      }
      if (debouncedSearch.trim()) query.search = debouncedSearch.trim();
      if (selectedStatus) query.status = selectedStatus as any;
      if (selectedCategoryId) query.categoryId = selectedCategoryId;

      const data = await assetsService.getAssets(query);
      setAssets(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch assets');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, selectedStatus, selectedCategoryId, isEmployee, currentUser?.email]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  // Handle Create
  const handleCreateAsset = async (payload: CreateAssetPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await assetsService.createAsset(payload);
      setIsCreateOpen(false);
      await loadAssets();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to create asset');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Update
  const handleUpdateAsset = async (id: string, payload: UpdateAssetPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      const updated = await assetsService.updateAsset(id, payload);
      setIsEditOpen(false);
      setActiveAsset(null);
      setAssets((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      await loadAssets();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to update asset');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Delete
  const handleDeleteAsset = async () => {
    if (!activeAsset) return;
    setActionLoading(true);
    setError(null);
    try {
      await assetsService.deleteAsset(activeAsset.id);
      setIsDeleteOpen(false);
      setActiveAsset(null);
      await loadAssets();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete asset');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle View History
  const handleOpenHistory = async (asset: Asset) => {
    setActiveAsset(asset);
    setIsHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const history = await assetsService.getAssetHistory(asset.id);
      setHistoryItems(history);
    } catch (err: any) {
      console.error('Failed to load asset history', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  return {
    assets,
    categories,
    loading,
    actionLoading,
    error,
    page,
    totalPages,
    total,
    counts,
    limit,
    search,
    selectedStatus,
    selectedCategoryId,
    isCreateOpen,
    isEditOpen,
    isDeleteOpen,
    isHistoryOpen,
    isDetailsOpen,
    activeAsset,
    historyItems,
    historyLoading,
    setPage,
    setSearch,
    setSelectedStatus,
    setSelectedCategoryId,
    setIsCreateOpen,
    setIsEditOpen,
    setIsDeleteOpen,
    setIsHistoryOpen,
    setIsDetailsOpen,
    setActiveAsset,
    handleCreateAsset,
    handleUpdateAsset,
    handleDeleteAsset,
    handleOpenHistory,
    setError,
    reloadAssets: loadAssets,
    currentUser,
    isEmployee,
  };
}
