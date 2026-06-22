'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CMReports() {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const { data, isLoading } = useQuery({
    queryKey: ['cm-reports', reportType],
    queryFn: () => api.get(`/analytics/reports?type=${reportType}`).then(r => r.data.data),
  });

  const handleDownload = () => {
    if (!data) return;
    const content = `CM GRIEVANCE DASHBOARD — ${reportType.toUpperCase()} REPORT\nGenerated: ${new Date().toLocaleString()}\nPeriod: ${reportType}\n\nSummary\n=======\nComplaints Submitted: ${data.submitted}\nComplaints Resolved: ${data.resolved}\nEscalations: ${data.escalated}\n\nBy Department\n=============\n${(data.byDept || []).map((d: any) => `${d.name}: ${d.count}`).join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `cm_grievance_${reportType}_report_${new Date().toISOString().split('T')[0]}.txt`;
    a.click(); URL.revokeObjectURL(url);
    toast.success('Report downloaded successfully!');
  };

  return (
    <CMDashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0 }}>Reports Center</h2>
          <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Generate and download operational reports</p>
        </div>
        <button
          onClick={handleDownload}
          style={{
            border: 'none',
            backgroundColor: '#1a73e8',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 12,
            padding: '8px 18px',
            borderRadius: 6,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 2px 4px rgba(26,115,232,0.2)'
          }}
        >
          <Download size={14} /> Download Report
        </button>
      </div>

      {/* Period Selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {(['daily', 'weekly', 'monthly'] as const).map(t => (
          <button
            key={t}
            onClick={() => setReportType(t)}
            style={{
              border: '1px solid #dce4ec',
              backgroundColor: reportType === t ? '#1a73e8' : '#ffffff',
              color: reportType === t ? '#ffffff' : '#4a5568',
              fontWeight: 700,
              fontSize: 12,
              padding: '8px 16px',
              borderRadius: 6,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              textTransform: 'capitalize',
              boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
            }}
          >
            <Calendar size={13} /> {t}
          </button>
        ))}
      </div>

      {isLoading ? <LoadingSpinner /> : data && (
        <>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 24 }}>
            {[
              { label: 'Submitted', value: data.submitted, color: '#3b82f6' },
              { label: 'Resolved', value: data.resolved, color: '#10b981' },
              { label: 'Escalated / Reopened', value: data.escalated, color: '#ef4444' },
            ].map(s => (
              <div key={s.label} style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderTop: `4px solid ${s.color}`,
                borderRadius: 12,
                padding: 24,
                textAlign: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#718096', marginTop: 8 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* By Department Chart */}
          {data.byDept?.length > 0 && (
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              marginBottom: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 14, color: '#1a202c' }}>Complaints by Department ({reportType})</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.byDept}>
                  <XAxis dataKey="name" tick={{ fill: '#4a5568', fontSize: 10, fontWeight: 500 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#4a5568', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12, color: '#202124' }} />
                  <Bar dataKey="count" fill="#1a73e8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* By Priority */}
          {data.byPriority?.length > 0 && (
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14, color: '#1a202c' }}>Complaints by Priority</h3>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {data.byPriority.map((p: any) => {
                  const colors: Record<string, string> = { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#10b981' };
                  const color = colors[p._id] || '#3b82f6';
                  return (
                    <div key={p._id} style={{
                      padding: '12px 24px',
                      borderRadius: 10,
                      background: `${color}10`,
                      border: `1px solid ${color}30`,
                      textAlign: 'center',
                      minWidth: 120
                    }}>
                      <div style={{ fontWeight: 800, fontSize: 24, color: color, lineHeight: 1 }}>{p.count}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#4a5568', textTransform: 'capitalize', marginTop: 6 }}>{p._id}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </CMDashboardLayout>
  );
}
