'use client';

import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../../../services/dashboard/dashboard.service';
import { DashboardData } from '../../../types/dashboard.types';

export function useDashboardPage({ enabled = true }: { enabled?: boolean } = {}) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const result = await dashboardService.getSummary();
      setData(result);
    } catch (err: any) {
      setError(err?.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (enabled) {
      fetchDashboardData();
    }
  }, [enabled, fetchDashboardData]);

  return {
    data,
    loading,
    error,
    refresh: fetchDashboardData,
  };
}
