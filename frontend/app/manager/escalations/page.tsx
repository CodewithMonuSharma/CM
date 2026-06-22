'use client';
import ManagerDashboardLayout from '@/components/ManagerDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { AlertTriangle, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, truncate } from '@/lib/utils';

export default function EscalationCenter() {
  const { data, isLoading } = useQuery({
    queryKey: ['escalations'],
    queryFn: () => api.get('/escalations').then(r => r.data.data.escalations),
  });

  const escalations = data || [];

  return (
    <ManagerDashboardLayout>
      <div className="page-header">
        <h1 className="page-title">Escalation Center</h1>
        <p className="page-subtitle">Cases escalated due to SLA breaches or unresolved issues</p>
      </div>

      {isLoading ? <LoadingSpinner /> : escalations.length === 0 ? (
        <EmptyState icon={<AlertTriangle size={36} />} title="No escalated complaints" description="No escalations at this time. Keep up the good work!" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {escalations.map((e: any) => (
            <div key={e._id} className="card" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                    <span style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', padding: '2px 8px', borderRadius: 999, fontSize: 10, fontWeight: 700 }}>
                      LEVEL {e.level}
                    </span>
                    {e.complaintId && <Badge value={e.complaintId.priority} type="priority" />}
                    {e.complaintId && <Badge value={e.complaintId.status} type="status" />}
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
                    {e.complaintId?.title || 'Complaint'}
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontFamily: 'monospace', marginLeft: 8 }}>{e.complaintId?.ticketNumber}</span>
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 8 }}>
                    <strong>Reason:</strong> {e.reason}
                  </p>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                    Escalated by {e.escalatedFrom?.fullName} → {e.escalatedTo?.fullName} · {formatDateTime(e.createdAt)}
                  </div>
                </div>
                {e.complaintId && (
                  <Link href={`/complaints/${e.complaintId._id}`} className="btn btn-secondary btn-sm" style={{ flexShrink: 0, marginLeft: 16 }}>
                    <Eye size={13} /> View
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </ManagerDashboardLayout>
  );
}
