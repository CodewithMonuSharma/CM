import React from 'react';
import { getStatusLabel, getPriorityLabel } from '@/lib/utils';

interface Props {
  value: string;
  type?: 'status' | 'priority';
}

export function Badge({ value, type = 'status' }: Props) {
  return (
    <span className={`badge badge-${value}`}>
      {type === 'status' ? getStatusLabel(value) : getPriorityLabel(value)}
    </span>
  );
}

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  subtitle?: string;
  trend?: { value: number; positive: boolean };
}

export function KpiCard({ title, value, icon, color = 'blue', subtitle, trend }: KpiCardProps) {
  return (
    <div className={`kpi-card ${color}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500, marginBottom: 8 }}>{title}</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1 }}>{value.toLocaleString()}</div>
          {subtitle && <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 6 }}>{subtitle}</div>}
          {trend && (
            <div style={{ fontSize: 11, marginTop: 6, color: trend.positive ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}% from last month
            </div>
          )}
        </div>
        <div style={{
          width: 42, height: 42, borderRadius: 10,
          background: color === 'blue' ? 'rgba(59,130,246,0.15)' :
            color === 'green' ? 'rgba(16,185,129,0.15)' :
            color === 'orange' ? 'rgba(245,158,11,0.15)' :
            color === 'red' ? 'rgba(239,68,68,0.15)' : 'rgba(139,92,246,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function Skeleton({ height = 20, width = '100%' }: { height?: number; width?: string | number }) {
  return <div className="skeleton" style={{ height, width }} />;
}

export function EmptyState({ icon, title, description, action }: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-secondary)' }}>
      {icon && <div style={{ marginBottom: 16, opacity: 0.4, display: 'flex', justifyContent: 'center' }}>{icon}</div>}
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 8 }}>{title}</div>
      {description && <div style={{ fontSize: 13, marginBottom: 20 }}>{description}</div>}
      {action}
    </div>
  );
}

export function LoadingSpinner({ size = 24 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <div style={{
        width: size, height: size,
        border: '2px solid var(--color-border)',
        borderTop: '2px solid var(--color-primary)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
