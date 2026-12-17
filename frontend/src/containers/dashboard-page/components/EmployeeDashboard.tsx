'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppShell } from '../../../components/AppShell';
import { Badge } from '../../../components/Badge';
import { Button } from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { UserProfile } from '../../../types/auth.types';
import { Employee } from '../../../types/employee.types';
import { Asset } from '../../../types/asset.types';
import { AssetRequest } from '../../../types/asset-request.types';
import { employeesService } from '../../../services/employees/employees.service';
import { assetRequestsService } from '../../../services/asset-requests/asset-requests.service';
import { formatDate } from '../../assets-page/utils/asset-filters';
import { AssetDetailsModal } from '../../assets-page/components/AssetDetailsModal';
import { RequestAssetModal } from './RequestAssetModal';
import { RaiseTicketModal } from './RaiseTicketModal';
import { AssetLifecycleModal } from './AssetLifecycleModal';
import { FaHistory } from 'react-icons/fa';

interface EmployeeDashboardProps {
  user: UserProfile | null;
}

export function EmployeeDashboard({ user }: EmployeeDashboardProps) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [myRequests, setMyRequests] = useState<AssetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modals
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedAssetForTicket, setSelectedAssetForTicket] = useState<string | undefined>(undefined);
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [isLifecycleModalOpen, setIsLifecycleModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  const fetchEmployeeProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const emp = await employeesService.getMyProfile(user?.email);
      setEmployee(emp);
    } catch (err: any) {
      console.error('Failed to load employee profile', err);
      setError(err?.message || 'Unable to retrieve your employee profile and assigned equipment.');
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  const fetchMyRequests = useCallback(async () => {
    setRequestsLoading(true);
    try {
      const requests = await assetRequestsService.getMyRequests(user?.email);
      setMyRequests(requests);
    } catch (err) {
      console.error('Failed to load employee requests', err);
    } finally {
      setRequestsLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    if (user) {
      fetchEmployeeProfile();
      fetchMyRequests();
    }
  }, [user, fetchEmployeeProfile, fetchMyRequests]);

  const activeAssignments =
    employee?.assignments?.filter((a) => a.status === 'ACTIVE' && a.asset?.status === 'ASSIGNED') || [];
  const returnedAssignments =
    employee?.assignments?.filter((a) => a.status === 'RETURNED') || [];

  const totalValue = activeAssignments.reduce((acc, a) => acc + (a.asset?.purchasePrice || 0), 0);

  const handleOpenAssetDetails = (asset: any) => {
    setSelectedAsset(asset);
    setIsAssetModalOpen(true);
  };

  const handleOpenLifecycle = (asset: any) => {
    setSelectedAsset(asset);
    setIsLifecycleModalOpen(true);
  };

  const handleRequestSuccess = () => {
    setSuccessMsg('Your asset request was submitted to IT administration for review.');
    fetchMyRequests();
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const handleTicketSuccess = () => {
    setSuccessMsg('Incident ticket raised successfully. An Asset Manager will inspect and take required action.');
    fetchMyRequests();
    fetchEmployeeProfile();
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  return (
    <AppShell
      title="My Equipment & Personal Custody"
      description="View hardware devices assigned to your care, verify serial specifications, request new equipment, and report damaged or missing assets."
      actions={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            onClick={() => setIsTicketModalOpen(true)}
            disabled={activeAssignments.length === 0}
            icon={<Icon name="report_problem" size={16} color="#d97706" />}
          >
            <span>Report Damaged / Lost Asset</span>
          </Button>

          <Button
            variant="primary"
            onClick={() => setIsRequestModalOpen(true)}
            icon={<Icon name="add_to_queue" size={16} color="#ffffff" />}
          >
            <span>Request New Equipment</span>
          </Button>
        </div>
      }
    >
      {error && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            background: 'var(--error-bg)',
            border: '1px solid var(--error-border)',
            color: 'var(--error)',
            marginBottom: '1.5rem',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <Icon name="error" size={20} color="var(--error)" />
          <span style={{ fontWeight: 600 }}>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            marginBottom: '1.5rem',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <Icon name="check_circle" size={20} color="#059669" />
          <span style={{ fontWeight: 600 }}>{successMsg}</span>
        </div>
      )}

      {/* 1. Employee Profile Welcome Banner */}
      <div
        className="card"
        style={{
          marginBottom: '2rem',
          padding: '1.5rem 1.75rem',
          background: 'linear-gradient(135deg, rgba(236, 253, 245, 0.6) 0%, rgba(248, 250, 252, 0.9) 100%)',
          border: '1px solid #a7f3d0',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
            <div
              className="avatar-circle"
              style={{
                width: '56px',
                height: '56px',
                fontSize: '22px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
              }}
            >
              {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'E'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h2
                  className="font-headline"
                  style={{
                    fontSize: '22px',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    margin: 0,
                  }}
                >
                  {user?.firstName || employee?.firstName || 'Employee'} {user?.lastName || employee?.lastName || ''}
                </h2>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#059669',
                    background: '#ffffff',
                    border: '1px solid #a7f3d0',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  {employee?.employeeCode || 'EMP-001'}
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#047857',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                  }}
                >
                  EMPLOYEE
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  marginTop: '0.4rem',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  flexWrap: 'wrap',
                }}
              >
                <span>
                  <strong>Department:</strong> {employee?.department || 'Engineering'}
                </span>
                <span>•</span>
                <span>
                  <strong>Designation:</strong> {employee?.designation || 'Software Architect'}
                </span>
                <span>•</span>
                <span>
                  <strong>Email:</strong> {user?.email || employee?.email}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
              color: '#059669',
              fontWeight: 600,
            }}
          >
            <Icon name="verified_user" size={16} color="#059669" />
            <span>Custody Authorized &amp; Active</span>
          </div>
        </div>
      </div>

      {/* 2. Personal Telemetry KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #10b981 0%, #059669 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Active Devices in Custody
              </span>
              <div className="font-headline" style={{ fontSize: '34px', color: '#059669', fontWeight: 800, marginTop: '0.35rem' }}>
                {activeAssignments.length}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#ecfdf5' }}>
              <Icon name="devices" size={24} color="#059669" />
            </div>
          </div>
          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
            Physical hardware currently checked out
          </div>
        </div>

        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Total Equipment Value
              </span>
              <div className="font-headline" style={{ fontSize: '34px', color: '#2563eb', fontWeight: 800, marginTop: '0.35rem' }}>
                Rs. {Math.round(totalValue).toLocaleString('en-LK')}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#eff6ff' }}>
              <Icon name="payments" size={24} color="#2563eb" />
            </div>
          </div>
          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
            Assigned hardware procurement value
          </div>
        </div>

        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Pending Requests / Tickets
              </span>
              <div className="font-headline" style={{ fontSize: '34px', color: '#d97706', fontWeight: 800, marginTop: '0.35rem' }}>
                {myRequests.filter((r) => r.status === 'PENDING').length}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#fffbeb' }}>
              <Icon name="pending_actions" size={24} color="#d97706" />
            </div>
          </div>
          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
            Awaiting administrator action
          </div>
        </div>

        <div className="kpi-card" style={{ '--card-accent': 'linear-gradient(90deg, #8b5cf6 0%, #7c3aed 100%)' } as any}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Returned &amp; Audited
              </span>
              <div className="font-headline" style={{ fontSize: '34px', color: '#7c3aed', fontWeight: 800, marginTop: '0.35rem' }}>
                {returnedAssignments.length}
              </div>
            </div>
            <div className="kpi-icon-box" style={{ background: '#f5f3ff' }}>
              <Icon name="assignment_return" size={24} color="#7c3aed" />
            </div>
          </div>
          <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '12px', color: 'var(--text-muted)' }}>
            Completed past hardware handovers
          </div>
        </div>
      </div>

      {/* 3. Active Assigned Equipment Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2.5rem' }}>
        <div
          style={{
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid var(--border-subtle)',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h2 className="font-headline" style={{ fontSize: '16.5px', color: 'var(--text-primary)', margin: 0, fontWeight: 800 }}>
              My Assigned Hardware ({activeAssignments.length})
            </h2>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Physical devices in your care under company custody agreement
            </p>
          </div>
        </div>

        <div className="table-container" style={{ border: 'none', borderRadius: 0, boxShadow: 'none' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '34%' }}>Device &amp; Hardware Model</th>
                <th style={{ width: '18%' }}>Serial Number</th>
                <th style={{ width: '15%' }}>Assigned Date</th>
                <th style={{ width: '13%' }}>Condition</th>
                <th style={{ width: '10%' }}>Status</th>
                <th style={{ width: '10%', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
                    Loading your assigned hardware assets...
                  </td>
                </tr>
              ) : activeAssignments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
                      <Icon name="inventory_2" size={36} color="var(--text-outline)" />
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        No physical equipment currently assigned
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '420px' }}>
                        Click <strong>"Request New Equipment"</strong> above to submit a hardware request to IT Asset Management.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                activeAssignments.map((asg) => (
                  <tr key={asg.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div
                          style={{
                            width: '38px',
                            height: '38px',
                            background: '#eff6ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '10px',
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="devices" size={20} color="var(--primary)" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '13.5px' }}>
                            {asg.asset?.name || 'Device'}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '2px' }}>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '11px',
                                fontWeight: 700,
                                color: 'var(--primary)',
                                background: '#ecfdf5',
                                border: '1px solid #a7f3d0',
                                padding: '1px 5px',
                                borderRadius: '4px',
                              }}
                            >
                              {asg.asset?.assetCode}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {asg.asset?.category?.name || 'Hardware'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="serial-pill" style={{ whiteSpace: 'nowrap' }}>
                        <Icon name="tag" size={13} color="var(--text-outline)" />
                        {asg.asset?.serialNumber || '—'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '12.5px', whiteSpace: 'nowrap' }}>
                      {formatDate(asg.assignedAt)}
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          color: '#334155',
                          textTransform: 'uppercase',
                        }}
                      >
                        {asg.asset?.condition || 'GOOD'}
                      </span>
                    </td>
                    <td>
                      <Badge variant="ASSIGNED">IN CUSTODY</Badge>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSelectedAssetForTicket(asg.assetId);
                            setIsTicketModalOpen(true);
                          }}
                          title="Report Damaged or Lost"
                          style={{ color: '#d97706', borderColor: '#fde68a', background: '#fffbeb' }}
                          icon={<Icon name="report_problem" size={15} color="#d97706" />}
                        >
                          Report Issue
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenAssetDetails(asg.asset)}
                          title="View Specifications & Warranty"
                          icon={<Icon name="visibility" size={15} color="var(--text-secondary)" />}
                        >
                          View
                        </Button>
                        <button
                          onClick={() => handleOpenLifecycle(asg.asset)}
                          title="Asset Lifecycle Audit Trail"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#2563eb',
                            transition: 'transform 0.2s ease, color 0.2s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'scale(1.25)';
                            e.currentTarget.style.color = '#1d4ed8';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.color = '#2563eb';
                          }}
                        >
                          <FaHistory size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. My Equipment Requests & Incident Tickets Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2.5rem' }}>
        <div
          style={{
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid var(--border-subtle)',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 className="font-headline" style={{ fontSize: '16px', color: 'var(--text-primary)', margin: 0, fontWeight: 800 }}>
              My Equipment Requests &amp; Incident Tickets ({myRequests.length})
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Track approval status of requested categories and damaged/lost reports
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchMyRequests}
              icon={<Icon name="refresh" size={15} color="var(--text-secondary)" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        <div className="table-container" style={{ border: 'none', borderRadius: 0, boxShadow: 'none' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Request Type</th>
                <th>Target Category / Asset</th>
                <th>Reason / Incident Details</th>
                <th>Submitted On</th>
                <th>Review Status</th>
                <th>IT Admin Notes</th>
              </tr>
            </thead>
            <tbody>
              {requestsLoading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    Loading requests and tickets...
                  </td>
                </tr>
              ) : myRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No pending or past equipment requests logged yet.
                  </td>
                </tr>
              ) : (
                myRequests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background:
                            req.type === 'NEW_ASSET'
                              ? '#eff6ff'
                              : req.type === 'DAMAGED_REPORT'
                              ? '#fffbeb'
                              : '#fef2f2',
                          color:
                            req.type === 'NEW_ASSET'
                              ? '#1d4ed8'
                              : req.type === 'DAMAGED_REPORT'
                              ? '#b45309'
                              : '#b91c1c',
                          border: `1px solid ${
                            req.type === 'NEW_ASSET'
                              ? '#bfdbfe'
                              : req.type === 'DAMAGED_REPORT'
                              ? '#fde68a'
                              : '#fecaca'
                          }`,
                        }}
                      >
                        {req.type === 'NEW_ASSET'
                          ? 'NEW ASSET REQUEST'
                          : req.type === 'DAMAGED_REPORT'
                          ? 'DAMAGED REPORT'
                          : 'LOST REPORT'}
                      </span>
                    </td>
                    <td>
                      {req.type === 'NEW_ASSET' ? (
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>
                          {req.category?.name || 'Hardware Category'}
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>
                            {req.asset?.name || 'Device'}
                          </div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {req.asset?.assetCode}
                          </span>
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-secondary)', maxWidth: '300px' }}>
                      {req.reason}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatDate(req.createdAt)}
                    </td>
                    <td>
                      <Badge
                        variant={
                          req.status === 'APPROVED' || req.status === 'RESOLVED'
                            ? 'AVAILABLE'
                            : req.status === 'REJECTED'
                            ? 'LOST'
                            : 'UNDER_REPAIR'
                        }
                      >
                        {req.status}
                      </Badge>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {req.adminNotes || (req.status === 'PENDING' ? 'Under IT Review' : '—')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Past Custody Records (if any) */}
      {returnedAssignments.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              padding: '1.25rem 1.75rem',
              borderBottom: '1px solid var(--border-subtle)',
              background: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <h3 className="font-headline" style={{ fontSize: '15px', color: 'var(--text-primary)', margin: 0, fontWeight: 800 }}>
                Past Hardware Handover &amp; Return History ({returnedAssignments.length})
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Devices previously assigned to you that have been verified and returned to depot
              </p>
            </div>
          </div>

          <div className="table-container" style={{ border: 'none', borderRadius: 0, boxShadow: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Device &amp; Tag</th>
                  <th>Serial / Model</th>
                  <th>Assigned Date</th>
                  <th>Returned Date</th>
                  <th>Return Condition</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {returnedAssignments.map((asg) => (
                  <tr key={asg.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>
                        {asg.asset?.name}
                      </div>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                        {asg.asset?.assetCode}
                      </span>
                    </td>
                    <td>
                      <span className="serial-pill">{asg.asset?.serialNumber || '—'}</span>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {formatDate(asg.assignedAt)}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {formatDate(asg.returnedAt)}
                    </td>
                    <td>
                      <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {asg.returnCondition || 'GOOD'}
                      </span>
                    </td>
                    <td>
                      <Badge variant="RETURNED">RETURNED</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Request Asset Modal */}
      <RequestAssetModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        employeeEmail={user?.email}
        onSuccess={handleRequestSuccess}
      />

      {/* Raise Ticket Modal */}
      <RaiseTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => {
          setIsTicketModalOpen(false);
          setSelectedAssetForTicket(undefined);
        }}
        activeAssignments={activeAssignments as any}
        employeeEmail={user?.email}
        initialAssetId={selectedAssetForTicket}
        onSuccess={handleTicketSuccess}
      />

      {/* Asset Specifications & Details Modal */}
      {selectedAsset && (
        <AssetDetailsModal
          isOpen={isAssetModalOpen}
          onClose={() => {
            setIsAssetModalOpen(false);
            setSelectedAsset(null);
          }}
          asset={selectedAsset}
        />
      )}

      {/* Asset Lifecycle Audit Trail Modal */}
      {selectedAsset && (
        <AssetLifecycleModal
          isOpen={isLifecycleModalOpen}
          onClose={() => {
            setIsLifecycleModalOpen(false);
            setSelectedAsset(null);
          }}
          asset={selectedAsset}
        />
      )}
    </AppShell>
  );
}

export default EmployeeDashboard;
