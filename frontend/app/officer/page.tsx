'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { KpiCard, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { FileText, Clock, CheckCircle, AlertTriangle, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, truncate } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';

export default function OfficerDashboard() {
  const { user } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['officer-complaints'],
    queryFn: () => api.get('/complaints?limit=50').then(r => r.data.data),
  });
  const { data: overview } = useQuery({
    queryKey: ['officer-overview'],
    queryFn: () => api.get('/analytics/overview').then(r => r.data.data),
  });

  const complaints = data?.complaints || [];
  const pending = complaints.filter((c: any) => ['assigned', 'in_progress'].includes(c.status));
  const resolved = complaints.filter((c: any) => ['resolved', 'closed'].includes(c.status));
  const critical = complaints.filter((c: any) => c.priority === 'critical');

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title">Officer Dashboard</h1>
        <p className="page-subtitle">Welcome back, {user?.fullName} — Your assigned complaints</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        <KpiCard title="Total Assigned" value={complaints.length} icon={<FileText size={20} color="#3b82f6" />} color="blue" />
        <KpiCard title="Pending" value={pending.length} icon={<Clock size={20} color="#f59e0b" />} color="orange" />
        <KpiCard title="Resolved" value={resolved.length} icon={<CheckCircle size={20} color="#10b981" />} color="green" />
        <KpiCard title="Critical" value={critical.length} icon={<AlertTriangle size={20} color="#ef4444" />} color="red" />
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700 }}>Assigned Complaints</h3>
          <Link href="/officer/complaints" style={{ fontSize: 12, color: '#1a73e8', textDecoration: 'none' }}>View All</Link>
        </div>
        {isLoading ? <LoadingSpinner /> : complaints.length === 0 ? (
          <EmptyState icon={<FileText size={36} />} title="No assigned complaints" description="You have no complaints assigned at this time." />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr><th>Ticket</th><th>Title</th><th>Priority</th><th>Status</th><th>Department</th><th>Filed</th><th></th></tr>
              </thead>
              <tbody>
                {complaints.slice(0, 10).map((c: any) => (
                  <tr key={c._id}>
                    <td style={{ fontFamily: 'monospace', fontSize: 11, color: '#1a73e8', fontWeight: 700 }}>{c.ticketNumber}</td>
                    <td style={{ fontWeight: 500 }}>{truncate(c.title, 45)}</td>
                    <td><Badge value={c.priority} type="priority" /></td>
                    <td><Badge value={c.status} type="status" /></td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{c.departmentId?.name}</td>
                    <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDateTime(c.createdAt)}</td>
                    <td>
                      <Link href={`/officer/complaints/${c._id}`} className="btn btn-secondary btn-sm">
                        <Eye size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
