'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { KpiCard, Badge, LoadingSpinner } from '@/components/ui';
import { Users, Building2, FileText, Shield, Eye, Plus } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, truncate } from '@/lib/utils';

export default function AdminDashboard() {
  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => api.get('/analytics/overview').then(r => r.data.data),
  });
  const { data: usersData } = useQuery({
    queryKey: ['admin-recent-users'],
    queryFn: () => api.get('/users?limit=5').then(r => r.data.data),
  });
  const { data: complaintsData } = useQuery({
    queryKey: ['admin-recent-complaints'],
    queryFn: () => api.get('/complaints?limit=10').then(r => r.data.data),
  });

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">System overview and management</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        <KpiCard title="Total Complaints" value={overview?.total || 0} icon={<FileText size={20} color="#3b82f6" />} color="blue" />
        <KpiCard title="Resolution Rate" value={`${overview?.resolutionRate || 0}%`} icon={<Shield size={20} color="#10b981" />} color="green" />
        <KpiCard title="Critical" value={overview?.critical || 0} icon={<Shield size={20} color="#ef4444" />} color="red" />
        <KpiCard title="SLA Breached" value={overview?.slaBreached || 0} icon={<Shield size={20} color="#8b5cf6" />} color="purple" />
      </div>

      {/* Quick Links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { href: '/admin/users', label: 'Manage Users', icon: <Users size={18} color="#3b82f6" />, desc: 'Create, edit, assign roles' },
          { href: '/admin/departments', label: 'Departments', icon: <Building2 size={18} color="#10b981" />, desc: 'Manage government departments' },
          { href: '/admin/complaints', label: 'All Complaints', icon: <FileText size={18} color="#f59e0b" />, desc: 'View and manage all complaints' },
          { href: '/admin/logs', label: 'Audit Logs', icon: <Shield size={18} color="#8b5cf6" />, desc: 'Track all system activity' },
        ].map(l => (
          <Link key={l.href} href={l.href} style={{ textDecoration: 'none' }}>
            <div className="card card-interactive" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--color-bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {l.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{l.label}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{l.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Complaints */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700 }}>Recent Complaints</h3>
          <Link href="/admin/complaints" style={{ fontSize: 12, color: '#1a73e8', textDecoration: 'none' }}>View All</Link>
        </div>
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Ticket</th><th>Title</th><th>Priority</th><th>Status</th><th>Filed</th><th></th></tr></thead>
            <tbody>
              {(complaintsData?.complaints || []).map((c: any) => (
                <tr key={c._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11, color: '#1a73e8', fontWeight: 700 }}>{c.ticketNumber}</td>
                  <td style={{ fontWeight: 500 }}>{truncate(c.title, 40)}</td>
                  <td><Badge value={c.priority} type="priority" /></td>
                  <td><Badge value={c.status} type="status" /></td>
                  <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDateTime(c.createdAt)}</td>
                  <td><Link href={`/complaints/${c._id}`} className="btn btn-secondary btn-sm"><Eye size={12} /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
