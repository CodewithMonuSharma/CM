'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Building2, TrendingUp, CheckCircle, AlertTriangle } from 'lucide-react';

export default function CMDepartments() {
  const { data, isLoading } = useQuery({
    queryKey: ['dept-analytics'],
    queryFn: () => api.get('/analytics/departments').then(r => r.data.data.departments),
  });

  const departments = data || [];

  const getColor = (rate: number) => {
    if (rate >= 80) return '#10b981';
    if (rate >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <CMDashboardLayout>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building2 size={24} color="#1a73e8" />
          <span>Department Analytics</span>
        </h2>
        <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Resolution rates and complaint volumes by department</p>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <>
          {/* Bar Chart */}
          <div style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 14, color: '#1a202c' }}>Resolution Rate by Department</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={departments} margin={{ left: 0, right: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#4a5568', fontSize: 10, fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#4a5568', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12, color: '#202124' }}
                  formatter={(v: any) => [`${Math.round(v)}%`, 'Resolution Rate']}
                />
                <Bar dataKey="resolutionRate" radius={[6, 6, 0, 0]}>
                  {departments.map((d: any, i: number) => (
                    <Cell key={i} fill={getColor(d.resolutionRate)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Department Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {departments.map((dept: any, i: number) => {
              const rate = Math.round(dept.resolutionRate);
              const color = getColor(rate);
              return (
                <div key={i} style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Building2 size={18} color={color} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#1a202c' }}>{dept.name}</div>
                        <div style={{ fontSize: 11, color: '#718096', fontWeight: 500 }}>{dept.total} total complaints</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, fontSize: 20, color }}>{rate}%</div>
                      <div style={{ fontSize: 10, color: '#718096', fontWeight: 600 }}>Resolution</div>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div style={{ height: 6, background: '#edf2f7', borderRadius: 3, marginBottom: 14 }}>
                    <div style={{ height: '100%', width: `${rate}%`, background: color, borderRadius: 3, transition: 'width 1s ease' }} />
                  </div>
                  {/* Status counts */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    {[
                      { label: 'Resolved', value: dept.resolved, icon: <CheckCircle size={11} color="#10b981" />, bg: '#f0fdf4' },
                      { label: 'Pending', value: dept.pending, icon: <TrendingUp size={11} color="#f59e0b" />, bg: '#fffbeb' },
                      { label: 'Critical', value: dept.critical, icon: <AlertTriangle size={11} color="#ef4444" />, bg: '#fdf2f2' },
                    ].map(s => (
                      <div key={s.label} style={{ background: s.bg, borderRadius: 8, padding: '8px 10px', textAlign: 'center', border: '1px solid rgba(0,0,0,0.02)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 4 }}>
                          {s.icon}
                          <span style={{ fontSize: 10, color: '#4a5568', fontWeight: 600 }}>{s.label}</span>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: 15, color: '#2d3748' }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </CMDashboardLayout>
  );
}
