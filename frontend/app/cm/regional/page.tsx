'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { Building2, Map, TrendingUp, CheckCircle, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function CMRegionalPerformance() {
  const { data: depts, isLoading: loadingDepts } = useQuery({
    queryKey: ['cm-departments'],
    queryFn: () => api.get('/analytics/departments').then(r => r.data.data.departments),
  });

  const { data: heatmapData, isLoading: loadingHeatmap } = useQuery({
    queryKey: ['cm-heatmap', 30],
    queryFn: () => api.get('/analytics/heatmap?days=30').then(r => r.data.data),
  });

  const departments = depts || [];
  const districts = heatmapData?.districtSummary || [];

  const getColor = (rate: number) => {
    if (rate >= 80) return '#10b981';
    if (rate >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <CMDashboardLayout>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Map size={24} color="#1a73e8" />
          <span>Regional & Departmental Performance</span>
        </h2>
        <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Real-time efficiency ratings and volume maps across departments and districts</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }} className="grid-responsive">
        {/* Department chart */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15, color: '#1a202c' }}>Department Efficiency</h3>
          {loadingDepts ? <LoadingSpinner /> : (
            <ResponsiveContainer width="100%" height={260}>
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
          )}
        </div>

        {/* District list summary */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15, color: '#1a202c' }}>District Activity</h3>
          {loadingHeatmap ? <LoadingSpinner /> : (
            <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>District</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Total</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Critical</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {districts.slice(0, 5).map((d: any, i: number) => {
                    const maxCount = districts[0]?.count || 1;
                    const pct = Math.round((d.count / maxCount) * 100);
                    return (
                      <tr key={i} style={{ borderBottom: i === districts.length - 1 ? 'none' : '1px solid #edf2f7' }}>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#2d3748' }}>{d._id || 'Unknown'}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 700 }}>{d.count}</td>
                        <td style={{ padding: '10px 14px', color: '#ef4444', fontWeight: 700 }}>{d.critical}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 60, height: 5, backgroundColor: '#edf2f7', borderRadius: 3 }}>
                              <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#1a73e8', borderRadius: 3 }} />
                            </div>
                            <span style={{ fontSize: 10, color: '#718096' }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Cards List */}
      <h3 style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: '#1a202c' }}>Department Breakdown</h3>
      {loadingDepts ? <LoadingSpinner /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {departments.map((dept: any, i: number) => {
            const rate = Math.round(dept.resolutionRate);
            const color = getColor(rate);
            return (
              <div key={i} style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 18,
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Building2 size={16} color={color} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 12, color: '#1a202c' }}>{dept.name}</div>
                      <div style={{ fontSize: 11, color: '#718096' }}>{dept.total} total complaints</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color }}>{rate}%</div>
                  </div>
                </div>
                <div style={{ height: 5, background: '#edf2f7', borderRadius: 3, marginBottom: 12 }}>
                  <div style={{ height: '100%', width: `${rate}%`, background: color, borderRadius: 3 }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                  {[
                    { label: 'Resolved', value: dept.resolved, icon: <CheckCircle size={10} color="#10b981" />, bg: '#f0fdf4' },
                    { label: 'Pending', value: dept.pending, icon: <TrendingUp size={10} color="#f59e0b" />, bg: '#fffbeb' },
                    { label: 'Critical', value: dept.critical, icon: <AlertTriangle size={10} color="#ef4444" />, bg: '#fdf2f2' },
                  ].map(s => (
                    <div key={s.label} style={{ background: s.bg, borderRadius: 6, padding: '6px', textAlign: 'center' }}>
                      <span style={{ fontSize: 9, color: '#4a5568', fontWeight: 600, display: 'block', marginBottom: 2 }}>{s.label}</span>
                      <span style={{ fontWeight: 800, fontSize: 13, color: '#2d3748' }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </CMDashboardLayout>
  );
}
