'use client';

import { useState, useEffect, useCallback } from 'react';
import { assignmentsService } from '../../../services/assignments/assignments.service';
import { returnsService } from '../../../services/returns/returns.service';
import { AssetAssignment, CreateReturnPayload } from '../../../types/assignment.types';
import { AssetCondition } from '../../../types/asset.types';

export function useReturnsPage() {
  const [activeAssignments, setActiveAssignments] = useState<AssetAssignment[]>([]);
  const [returnedLogs, setReturnedLogs] = useState<AssetAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Return modal
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<AssetAssignment | null>(null);
  const [condition, setCondition] = useState<AssetCondition>('GOOD');
  const [notes, setNotes] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [activeRes, returnedRes] = await Promise.all([
        assignmentsService.getAssignments({ limit: 50, status: 'ACTIVE' }),
        assignmentsService.getAssignments({ limit: 50, status: 'RETURNED' }),
      ]);
      setActiveAssignments(activeRes.items);
      setReturnedLogs(returnedRes.items);
    } catch (err: any) {
      setError(err?.message || 'Failed to load return records');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleProcessReturn = async (payload: CreateReturnPayload) => {
    setActionLoading(true);
    setError(null);
    try {
      await returnsService.processReturn(payload);
      setIsReturnModalOpen(false);
      setSelectedAssignment(null);
      await loadData();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to process return');
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  return {
    activeAssignments,
    returnedLogs,
    loading,
    actionLoading,
    error,
    isReturnModalOpen,
    selectedAssignment,
    condition,
    notes,
    setIsReturnModalOpen,
    setSelectedAssignment,
    setCondition,
    setNotes,
    handleProcessReturn,
    setError,
    reload: loadData,
  };
}
