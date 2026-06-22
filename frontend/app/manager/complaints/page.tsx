'use client';
import ManagerDashboardLayout from '@/components/ManagerDashboardLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { FileText, Eye, RefreshCw, Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, truncate } from '@/lib/utils';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ManagerComplaintsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['manager-complaints-list', status],
    queryFn: () =>
      api.get(`/complaints?limit=100${status ? `&status=${status}` : ''}`).then(r => r.data.data),
  });

  const complaints = (data?.complaints || []).filter((c: any) =>
    search
      ? c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.ticketNumber?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  const statuses = ['', 'open', 'assigned', 'in_progress', 'resolved', 'reopened', 'closed'];

  return (
    <ManagerDashboardLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Department Complaints</h1>
          <p className="page-subtitle">All complaints assigned to your department — manage and escalate as needed</p>
        </div>
        <Link href="/manager/escalations" className="btn btn-secondary btn-sm">
          <Filter size={13} /> Escalation Center
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="input-field"
            style={{ paddingLeft: 32 }}
            placeholder="Search by title or ticket…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {statuses.map(s => (
            <button
              key={s}
              className={`btn ${status === s ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setStatus(s)}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <LoadingSpinner />
        ) : complaints.length === 0 ? (
          <EmptyState
            icon={<FileText size={36} />}
            title="No complaints found"
            description="No complaints match your current filters."
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Officer</th>
                  <th>Filed On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c: any) => (
                  <tr key={c._id}>
                    <td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--color-primary-light)' }}>
                      {c.ticketNumber}
                    </td>
                    <td style={{ fontWeight: 500 }}>{truncate(c.title, 42)}</td>
                    <td><Badge value={c.priority} type="priority" /></td>
                    <td><Badge value={c.status} type="status" /></td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                      {c.assignedOfficerId?.fullName || (
                        <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Unassigned</span>
                      )}
                    </td>
                    <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                      {formatDateTime(c.createdAt)}
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <Link href={`/complaints/${c._id}`} className="btn btn-secondary btn-sm">
                        <Eye size={12} />
                      </Link>
                      <Link href={`/manager/reassign/${c._id}`} className="btn btn-secondary btn-sm">
                        <RefreshCw size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: 'var(--color-text-muted)' }}>
        Showing {complaints.length} complaint{complaints.length !== 1 ? 's' : ''}
      </div>
    </ManagerDashboardLayout>
  );
}
