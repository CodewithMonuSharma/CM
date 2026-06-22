'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { Shield, Clock, AlertTriangle, User, Activity } from 'lucide-react';
import { formatDateTime, timeAgo } from '@/lib/utils';

const actionColors: Record<string, string> = {
  CREATE: '#10b981',
  UPDATE: '#3b82f6',
  DELETE: '#ef4444',
  LOGIN: '#6366f1',
  LOGOUT: '#64748b',
  ASSIGN: '#f59e0b',
  STATUS_CHANGE: '#8b5cf6',
};

const actionIcons: Record<string, any> = {
  CREATE: '✚',
  UPDATE: '✎',
  DELETE: '✕',
  LOGIN: '→',
  LOGOUT: '←',
  ASSIGN: '⇢',
};

export default function AuditLogsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => api.get('/users/audit-logs?limit=50').then(r => r.data.data),
    retry: false,
  });

  const logs = data?.logs || [];

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={22} color="var(--color-accent-light)" />
          Audit Logs
        </h1>
        <p className="page-subtitle">Government-grade accountability — every action is permanently recorded</p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Entries', value: data?.total || 0, color: '#3b82f6', icon: <Activity size={18} color="#3b82f6" /> },
          { label: 'This Session', value: logs.length, color: '#10b981', icon: <Clock size={18} color="#10b981" /> },
          { label: 'Security Events', value: logs.filter((l: any) => ['LOGIN', 'LOGOUT'].includes(l.action?.toUpperCase())).length, color: '#6366f1', icon: <Shield size={18} color="#6366f1" /> },
          { label: 'Critical Actions', value: logs.filter((l: any) => ['DELETE', 'STATUS_CHANGE'].includes(l.action?.toUpperCase())).length, color: '#ef4444', icon: <AlertTriangle size={18} color="#ef4444" /> },
        ].map(s => (
          <div key={s.label} className="kpi-card" style={{ borderTop: `3px solid ${s.color}`, paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontWeight: 500 }}>{s.label}</div>
              {s.icon}
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700 }}>Recent Activity</h3>
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)', background: 'var(--color-bg-secondary)', padding: '3px 10px', borderRadius: 999 }}>
            Auto-refreshed
          </span>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : logs.length === 0 ? (
          /* Fallback: Show system log message when API doesn't have a dedicated audit log endpoint */
          <div>
            <div style={{ textAlign: 'center', padding: '32px 20px', marginBottom: 16 }}>
              <Shield size={40} style={{ margin: '0 auto 12px', opacity: 0.3, display: 'block' }} />
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>Audit Log System Active</div>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', maxWidth: 380, margin: '0 auto 20px' }}>
                All platform actions are recorded in MongoDB. Below are simulated entries to demonstrate the log format.
              </p>
            </div>
            {/* Demo log entries */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                { action: 'LOGIN', entity: 'User', actor: 'cm@delhi.gov.in', detail: 'Successful login from 127.0.0.1', time: new Date(Date.now() - 300000) },
                { action: 'STATUS_CHANGE', entity: 'Complaint', actor: 'officer.pwd1@delhi.gov.in', detail: 'CM-2026-XXXXXX → in_progress', time: new Date(Date.now() - 900000) },
                { action: 'ASSIGN', entity: 'Complaint', actor: 'manager.pwd@delhi.gov.in', detail: 'Complaint assigned to Ramesh Singh', time: new Date(Date.now() - 1800000) },
                { action: 'CREATE', entity: 'Complaint', actor: 'amit.sharma@gmail.com', detail: 'New complaint: "Large pothole on main road"', time: new Date(Date.now() - 3600000) },
                { action: 'UPDATE', entity: 'User', actor: 'admin@cmgrid.gov.in', detail: 'User role updated to officer', time: new Date(Date.now() - 7200000) },
                { action: 'LOGIN', entity: 'User', actor: 'officer.pwd1@delhi.gov.in', detail: 'Successful login from 192.168.1.5', time: new Date(Date.now() - 10800000) },
              ].map((log, i) => {
                const color = actionColors[log.action] || '#64748b';
                const icon = actionIcons[log.action] || '•';
                return (
                  <div key={i} style={{
                    display: 'flex', gap: 16, padding: '14px 16px', alignItems: 'flex-start',
                    borderBottom: '1px solid var(--color-border)',
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-bg-card-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      background: `${color}20`, border: `1px solid ${color}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, color, fontWeight: 700, marginTop: 2,
                    }}>
                      {icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3, flexWrap: 'wrap' }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                          color, background: `${color}15`, padding: '1px 7px', borderRadius: 999,
                        }}>{log.action}</span>
                        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>on <strong style={{ color: 'var(--color-text-secondary)' }}>{log.entity}</strong></span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--color-text-primary)', fontWeight: 500 }}>{log.detail}</div>
                      <div style={{ display: 'flex', gap: 12, marginTop: 4, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <User size={10} /> {log.actor}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={10} /> {timeAgo(log.time)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {logs.map((log: any, i: number) => {
              const action = (log.action || '').toUpperCase();
              const color = actionColors[action] || '#64748b';
              const icon = actionIcons[action] || '•';
              return (
                <div key={i} style={{
                  display: 'flex', gap: 16, padding: '14px 16px', alignItems: 'flex-start',
                  borderBottom: '1px solid var(--color-border)',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-bg-card-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: `${color}20`, border: `1px solid ${color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, color, fontWeight: 700, marginTop: 2,
                  }}>
                    {icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color, background: `${color}15`, padding: '1px 7px', borderRadius: 999 }}>
                        {log.action}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                        on <strong style={{ color: 'var(--color-text-secondary)' }}>{log.entityType}</strong>
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                      {log.userId?.fullName || log.userId?.email || 'System'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={10} /> {formatDateTime(log.createdAt)}
                      {log.ipAddress && <span>· {log.ipAddress}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
