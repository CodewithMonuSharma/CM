'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner } from '@/components/ui';
import { AlertTriangle, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime } from '@/lib/utils';

export default function CMAlerts() {
  const { data, isLoading } = useQuery({
    queryKey: ['cm-critical-alerts'],
    queryFn: () => api.get('/complaints?priority=critical&limit=50').then(r => r.data.data),
    refetchInterval: 30000,
  });

  const complaints = data?.complaints || [];

  return (
    <CMDashboardLayout>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#dc2626', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={24} color="#dc2626" />
          <span>Critical Alert Center</span>
        </h2>
        <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Life-threatening, urgent, and escalated complaints requiring immediate action</p>
      </div>

      {/* Priority Legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {['critical', 'high', 'medium', 'low'].map(p => (
          <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Badge value={p} type="priority" />
          </div>
        ))}
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {complaints.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: 60,
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              color: '#718096',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <AlertTriangle size={40} style={{ opacity: 0.3, margin: '0 auto 16px', display: 'block' }} color="#718096" />
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1a202c' }}>No critical complaints</div>
              <div style={{ fontSize: 13, marginTop: 6 }}>All critical issues are under control.</div>
            </div>
          ) : (
            complaints.map((c: any) => (
              <div key={c._id} style={{
                background: '#ffffff',
                border: '1px solid',
                borderColor: c.priority === 'critical' ? '#f87171' : '#e2e8f0',
                borderRadius: 12,
                padding: '16px 20px',
                boxShadow: c.priority === 'critical' ? '0 2px 10px rgba(239, 68, 68, 0.04)' : '0 1px 3px rgba(0,0,0,0.02)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                      <Badge value={c.priority} type="priority" />
                      <Badge value={c.status} type="status" />
                      <span style={{ fontSize: 11, color: '#718096', fontFamily: 'monospace', fontWeight: 600 }}>{c.ticketNumber}</span>
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: '#1a202c' }}>{c.title}</h3>
                    <div style={{ display: 'flex', gap: 16, fontSize: 11, color: '#718096', fontWeight: 500 }}>
                      <span>{c.departmentId?.name}</span>
                      <span>•</span>
                      <span>{c.district || 'Delhi'}</span>
                      <span>•</span>
                      <span>Filed: {formatDateTime(c.createdAt)}</span>
                    </div>
                  </div>
                  <Link href={`/complaints/${c._id}`} className="btn btn-secondary btn-sm" style={{
                    flexShrink: 0,
                    borderColor: '#cbd5e0',
                    backgroundColor: '#ffffff',
                    color: '#4a5568'
                  }}>
                    <Eye size={13} /> View
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </CMDashboardLayout>
  );
}
