'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { Shield, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, truncate } from '@/lib/utils';

export default function AuditLogs() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-complaints-all'],
    queryFn: () => api.get('/complaints?limit=50').then(r => r.data.data),
  });

  const complaints = data?.complaints || [];

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title"><Shield size={20} style={{ display: 'inline', marginRight: 8 }} />All Complaints</h1>
        <p className="page-subtitle">Full visibility into all system complaints — admin view</p>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card">
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Showing {complaints.length} most recent complaints</span>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Ticket</th><th>Title</th><th>Citizen</th><th>Department</th><th>Priority</th><th>Status</th><th>Filed</th><th></th></tr>
              </thead>
              <tbody>
                {complaints.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>No complaints found</td></tr>
                ) : (
                  complaints.map((c: any) => (
                    <tr key={c._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: 11, color: '#1a73e8', fontWeight: 700 }}>{c.ticketNumber}</td>
                      <td style={{ fontWeight: 500 }}>{truncate(c.title, 35)}</td>
                      <td style={{ fontSize: 12 }}>{c.citizenId?.fullName || 'Anonymous'}</td>
                      <td style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{c.departmentId?.name}</td>
                      <td><Badge value={c.priority} type="priority" /></td>
                      <td><Badge value={c.status} type="status" /></td>
                      <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDateTime(c.createdAt)}</td>
                      <td><Link href={`/complaints/${c._id}`} className="btn btn-secondary btn-sm"><Eye size={12} /></Link></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
