'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner } from '@/components/ui';
import { useState } from 'react';
import { ClipboardList, Search, Eye, Filter } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime } from '@/lib/utils';

export default function CMGrievanceList() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);

  // Fetch complaints
  const { data, isLoading } = useQuery({
    queryKey: ['cm-complaints-list', search, status, priority, page],
    queryFn: () => {
      let url = `/complaints?limit=15&page=${page}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (status) url += `&status=${status}`;
      if (priority) url += `&priority=${priority}`;
      return api.get(url).then(r => r.data.data);
    },
  });

  const { data: deptsData } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then(r => r.data.data),
  });

  const complaints = data?.complaints || [];
  const totalPages = data?.pagination?.pages || 1;
  const totalItems = data?.pagination?.total || 0;

  return (
    <CMDashboardLayout>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ClipboardList size={24} color="#1a73e8" />
          <span>Grievance Register</span>
        </h2>
        <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Comprehensive registry of all public grievances filed in the state database</p>
      </div>

      {/* Filter Toolbar */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        padding: '16px 20px',
        marginBottom: 20,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        display: 'flex',
        gap: 16,
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} color="#718096" style={{ position: 'absolute', left: 12, top: 11 }} />
          <input
            type="text"
            placeholder="Search by ticket or title..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{
              width: '100%',
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e0',
              borderRadius: 6,
              padding: '8px 12px 8px 36px',
              fontSize: 13,
              color: '#2d3748',
              outline: 'none'
            }}
          />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Filter size={14} color="#718096" />
          <select
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1); }}
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e0',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 13,
              color: '#4a5568',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
            <option value="reopened">Reopened</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div>
          <select
            value={priority}
            onChange={e => { setPriority(e.target.value); setPage(1); }}
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e0',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 13,
              color: '#4a5568',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, color: '#718096', marginLeft: 'auto' }}>
          Total records: {totalItems}
        </div>
      </div>

      {/* Table grid */}
      {isLoading ? <LoadingSpinner /> : (
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          color: '#202124'
        }}>
          <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Ticket</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Title</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Department</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Priority</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Created</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, color: '#4a5568' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: '#718096', padding: 40 }}>
                      No records matched the filter criteria
                    </td>
                  </tr>
                ) : (
                  complaints.map((c: any, i: number) => (
                    <tr key={i} style={{ borderBottom: i === complaints.length - 1 ? 'none' : '1px solid #edf2f7' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, fontFamily: 'monospace', color: '#1a73e8' }}>{c.ticketNumber}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: '#2d3748' }}>
                        <div style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.title}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#4a5568' }}>{c.departmentId?.name}</td>
                      <td style={{ padding: '14px 16px' }}><Badge value={c.priority} type="priority" /></td>
                      <td style={{ padding: '14px 16px' }}><Badge value={c.status} type="status" /></td>
                      <td style={{ padding: '14px 16px', color: '#718096' }}>{formatDateTime(c.createdAt)}</td>
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <Link href={`/complaints/${c._id}`} style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 12px',
                          backgroundColor: '#f7fafc',
                          border: '1px solid #cbd5e0',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#4a5568',
                          textDecoration: 'none'
                        }}>
                          <Eye size={12} /> View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                style={{
                  border: '1px solid #dce4ec',
                  backgroundColor: '#ffffff',
                  color: page === 1 ? '#cbd5e0' : '#4a5568',
                  padding: '6px 12px',
                  borderRadius: 6,
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                  fontSize: 12,
                  fontWeight: 600
                }}
              >
                Previous
              </button>
              <span style={{ display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 700, color: '#4a5568', padding: '0 8px' }}>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                style={{
                  border: '1px solid #dce4ec',
                  backgroundColor: '#ffffff',
                  color: page === totalPages ? '#cbd5e0' : '#4a5568',
                  padding: '6px 12px',
                  borderRadius: 6,
                  cursor: page === totalPages ? 'not-allowed' : 'pointer',
                  fontSize: 12,
                  fontWeight: 600
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </CMDashboardLayout>
  );
}
