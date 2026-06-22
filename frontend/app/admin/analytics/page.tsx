'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { KpiCard, LoadingSpinner } from '@/components/ui';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
} from 'recharts';
import { Activity, TrendingUp, Users, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminAnalyticsPage() {
  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => api.get('/analytics/overview').then(r => r.data.data),
  });
  const { data: deptData, isLoading: loadingDepts } = useQuery({
    queryKey: ['analytics-departments'],
    queryFn: () => api.get('/analytics/departments').then(r => r.data.data),
  });

  const statusPieData = overview ? [
    { name: 'Open', value: overview.open },
    { name: 'Assigned', value: overview.assigned },
    { name: 'In Progress', value: overview.inProgress },
    { name: 'Resolved', value: overview.resolved },
    { name: 'Closed', value: overview.closed },
    { name: 'Reopened', value: overview.reopened },
  ].filter(d => d.value > 0) : [];

  const trendData = (overview?.monthlyTrend || []).map((m: any) => ({
    month: MONTH_NAMES[(m._id.month - 1) % 12],
    total: m.total,
    resolved: m.resolved,
  }));

  const depts = (deptData?.departments || []).slice(0, 8);

  const isLoading = loadingOverview || loadingDepts;

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Activity size={22} color="var(--color-primary)" />
          Platform Analytics
        </h1>
        <p className="page-subtitle">Comprehensive system-wide insights for administrators</p>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 28 }}>
        <KpiCard title="Total Complaints" value={overview?.total || 0} icon={<Activity size={20} color="#3b82f6" />} color="blue" />
        <KpiCard title="Resolution Rate" value={`${overview?.resolutionRate || 0}%`} icon={<CheckCircle size={20} color="#10b981" />} color="green" />
        <KpiCard title="Critical Open" value={overview?.critical || 0} icon={<AlertTriangle size={20} color="#ef4444" />} color="red" />
        <KpiCard title="SLA Breached" value={overview?.slaBreached || 0} icon={<Clock size={20} color="#8b5cf6" />} color="purple" />
        <KpiCard title="Pending Total" value={overview?.pending || 0} icon={<TrendingUp size={20} color="#f59e0b" />} color="orange" />
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Trend + Status row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>

            {/* Monthly Trend */}
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: 14 }}>
                <TrendingUp size={14} style={{ display: 'inline', marginRight: 6, color: 'var(--color-primary)' }} />
                6-Month Submission Trend
              </h3>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                    <Tooltip
                      contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }}
                    />
                    <Area type="monotone" dataKey="total" stroke="#3b82f6" fill="url(#totalGrad)" strokeWidth={2} name="Submitted" />
                    <Area type="monotone" dataKey="resolved" stroke="#10b981" fill="url(#resolvedGrad)" strokeWidth={2} name="Resolved" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                  No trend data available yet
                </div>
              )}
            </div>

            {/* Status Distribution Pie */}
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: 14 }}>Status Distribution</h3>
              {statusPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                      dataKey="value" paddingAngle={3}
                    >
                      {statusPieData.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }}
                    />
                    <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                  No data yet
                </div>
              )}
            </div>
          </div>

          {/* Department Performance Bar Chart */}
          {depts.length > 0 && (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: 14 }}>
                <Users size={14} style={{ display: 'inline', marginRight: 6, color: 'var(--color-accent)' }} />
                Department Performance
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={depts} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                  <YAxis
                    type="category" dataKey="name" width={140}
                    tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                    tickFormatter={(v: string) => v.length > 18 ? v.slice(0, 18) + '…' : v}
                  />
                  <Tooltip
                    contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="total" fill="#3b82f6" name="Total" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="resolved" fill="#10b981" name="Resolved" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="pending" fill="#f59e0b" name="Pending" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Department Table */}
          {depts.length > 0 && (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Department Breakdown</h3>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Total</th>
                      <th>Resolved</th>
                      <th>Pending</th>
                      <th>Critical</th>
                      <th>Resolution Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {depts.map((dept: any) => (
                      <tr key={dept._id}>
                        <td style={{ fontWeight: 600, fontSize: 13 }}>{dept.name}</td>
                        <td>{dept.total}</td>
                        <td style={{ color: 'var(--color-success)' }}>{dept.resolved}</td>
                        <td style={{ color: 'var(--color-warning)' }}>{dept.pending}</td>
                        <td style={{ color: dept.critical > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                          {dept.critical}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ flex: 1, height: 6, background: 'var(--color-bg-secondary)', borderRadius: 3, overflow: 'hidden', minWidth: 60 }}>
                              <div style={{
                                height: '100%', borderRadius: 3,
                                width: `${Math.min(100, Math.round(dept.resolutionRate))}%`,
                                background: dept.resolutionRate >= 70 ? 'var(--color-success)' : dept.resolutionRate >= 40 ? 'var(--color-warning)' : 'var(--color-danger)',
                              }} />
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 700, minWidth: 36, textAlign: 'right' }}>
                              {Math.round(dept.resolutionRate)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
