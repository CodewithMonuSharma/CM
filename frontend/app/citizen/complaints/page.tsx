'use client';
import CitizenDashboardLayout from '@/components/CitizenDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { FileText, Eye, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, truncate } from '@/lib/utils';
import { useState } from 'react';

export default function CitizenComplaintsPage() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['citizen-all-complaints', status],
    queryFn: () =>
      api.get(`/complaints?limit=50${status ? `&status=${status}` : ''}`).then(r => r.data.data),
  });

  const complaints = (data?.complaints || []).filter((c: any) =>
    search
      ? c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.ticketNumber?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  const statuses = ['', 'open', 'assigned', 'in_progress', 'resolved', 'reopened', 'closed'];

  return (
    <CitizenDashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0 }}>My Complaints</h2>
          <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>All complaints you have submitted — track them to resolution</p>
        </div>
        <Link href="/complaints/create" style={{
          backgroundColor: '#0b3c73',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: 12,
          padding: '8px 18px',
          borderRadius: 6,
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          boxShadow: '0 2px 4px rgba(11,60,115,0.15)'
        }}>
          <Plus size={14} /> New Complaint
        </Link>
      </div>

      {/* Filters Toolbar */}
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
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <Search size={14} color="#718096" style={{ position: 'absolute', left: 10, top: 12 }} />
          <input
            style={{
              width: '100%',
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e0',
              borderRadius: 6,
              padding: '8px 12px 8px 32px',
              fontSize: 13,
              color: '#2d3748',
              outline: 'none'
            }}
            placeholder="Search by title or ticket…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {/* Status filters */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              style={{
                border: '1px solid #dce4ec',
                backgroundColor: status === s ? '#0b3c73' : '#ffffff',
                color: status === s ? '#ffffff' : '#4a5568',
                fontWeight: 700,
                fontSize: 11,
                padding: '6px 12px',
                borderRadius: 6,
                cursor: 'pointer',
                textTransform: 'capitalize',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
              }}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Table Card */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: 24,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        color: '#202124'
      }}>
        {isLoading ? (
          <LoadingSpinner />
        ) : complaints.length === 0 ? (
          <EmptyState
            icon={<FileText size={36} />}
            title="No complaints found"
            description="Try changing your filters, or submit a new complaint."
            action={<Link href="/complaints/create" className="btn btn-primary">Submit Complaint</Link>}
          />
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Ticket #</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Title</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Category</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Priority</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Filed On</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, color: '#4a5568' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c: any, i: number) => (
                  <tr key={c._id} style={{ borderBottom: i === complaints.length - 1 ? 'none' : '1px solid #edf2f7' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, fontFamily: 'monospace', color: '#1a73e8' }}>
                      {c.ticketNumber}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#2d3748' }}>{truncate(c.title, 45)}</td>
                    <td style={{ padding: '14px 16px', color: '#4a5568' }}>
                      {c.categoryId?.categoryName || '—'}
                    </td>
                    <td style={{ padding: '14px 16px' }}><Badge value={c.priority} type="priority" /></td>
                    <td style={{ padding: '14px 16px' }}><Badge value={c.status} type="status" /></td>
                    <td style={{ padding: '14px 16px', color: '#718096' }}>
                      {formatDateTime(c.createdAt)}
                    </td>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ marginTop: 16, fontSize: 12, color: '#718096', fontWeight: 700 }}>
        Showing {complaints.length} complaint{complaints.length !== 1 ? 's' : ''}{status ? ` with status "${status}"` : ''}
      </div>
    </CitizenDashboardLayout>
  );
}
