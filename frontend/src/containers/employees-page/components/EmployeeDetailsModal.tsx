'use client';

import React from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Badge } from '../../../components/Badge';
import { Icon } from '../../../components/Icon';
import { Employee } from '../../../types/employee.types';
import { formatDate } from '../../assets-page/utils/asset-filters';
import { FaRegEdit } from 'react-icons/fa';

export interface EmployeeDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  onEdit?: (employee: Employee) => void;
}

export function EmployeeDetailsModal({
  isOpen,
  onClose,
  employee,
  onEdit,
}: EmployeeDetailsModalProps) {
  if (!employee) return null;

  const activeAssignments =
    employee.assignments?.filter(
      (a) => a.status === 'ACTIVE' && a.asset?.status === 'ASSIGNED',
    ) || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Icon name="badge" size={20} color="var(--primary)" />
          <span>Employee Custody Profile &amp; Directory Information</span>
        </div>
      }
      maxWidth="700px"
      footer={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div>
            {onEdit && (
              <Button
                variant="secondary"
                onClick={() => {
                  onClose();
                  onEdit(employee);
                }}
                icon={<FaRegEdit size={14} />}
              >
                Edit Employee Profile
              </Button>
            )}
          </div>
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Profile Header Banner */}
        <div
          style={{
            padding: '1.25rem',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(238, 242, 255, 0.7), rgba(248, 250, 252, 0.9))',
            border: '1px solid var(--border-subtle, #e2e8f0)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              className="avatar-circle"
              style={{
                width: '52px',
                height: '52px',
                fontSize: '20px',
                background: 'linear-gradient(135deg, var(--primary), #4f46e5)',
                color: '#ffffff',
                fontWeight: 700,
              }}
            >
              {employee.firstName ? employee.firstName.charAt(0).toUpperCase() : 'E'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 800,
                    color: 'var(--primary, #2563eb)',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  {employee.employeeCode}
                </span>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'var(--text-secondary, #475569)',
                    background: '#f1f5f9',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  {employee.department || 'General'}
                </span>
              </div>
              <h2
                className="font-headline"
                style={{
                  fontSize: '20px',
                  fontWeight: 800,
                  color: 'var(--text-primary, #0f172a)',
                  margin: '0.35rem 0 0 0',
                }}
              >
                {employee.firstName} {employee.lastName}
              </h2>
              <div style={{ fontSize: '13px', color: 'var(--text-muted, #64748b)', marginTop: '0.15rem' }}>
                {employee.designation || 'Employee'}
              </div>
            </div>
          </div>

          <div>
            <Badge variant={employee.status}>{employee.status}</Badge>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div>
          <h3
            style={{
              fontSize: '12.5px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-muted, #64748b)',
              marginBottom: '0.625rem',
            }}
          >
            Employee Directory &amp; Contact Records
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.875rem',
              background: '#ffffff',
              border: '1px solid var(--border-subtle, #e2e8f0)',
              borderRadius: '10px',
              padding: '1.15rem',
            }}
          >
            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Email Address</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px', wordBreak: 'break-all' }}>
                {employee.email}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Department</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {employee.department || '—'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Designation</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {employee.designation || '—'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>Registered On</span>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {formatDate(employee.createdAt)}
              </div>
            </div>
          </div>
        </div>

        {/* Hardware in Custody Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.625rem' }}>
            <h3
              style={{
                fontSize: '12.5px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted, #64748b)',
                margin: 0,
              }}
            >
              Hardware Currently in Custody ({activeAssignments.length})
            </h3>
            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              Assigned physical devices
            </span>
          </div>

          {activeAssignments.length === 0 ? (
            <div
              style={{
                padding: '2rem 1.5rem',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid var(--border-subtle, #e2e8f0)',
                textAlign: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <Icon name="inventory_2" size={28} color="var(--text-outline)" />
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                No hardware assets currently assigned
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                This employee has no active physical equipment checked out.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {activeAssignments.map((asg) => (
                <div
                  key={asg.id}
                  style={{
                    padding: '0.875rem 1rem',
                    borderRadius: '8px',
                    background: '#ffffff',
                    border: '1px solid var(--border-subtle, #e2e8f0)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '6px',
                        background: '#eff6ff',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="devices" size={18} color="var(--primary)" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                        {asg.asset?.name || 'Device'}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '2px' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--primary)',
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            padding: '1px 5px',
                            borderRadius: '4px',
                          }}
                        >
                          {asg.asset?.assetCode}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Assigned: {formatDate(asg.assignedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Badge variant={asg.asset?.status || 'ASSIGNED'}>
                      {asg.asset?.status || 'ASSIGNED'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default EmployeeDetailsModal;
