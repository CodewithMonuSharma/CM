'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { Map } from 'lucide-react';
import { useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import map to avoid SSR issues
const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <div style={{
      height: 450,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0b0f19',
      borderRadius: 12
    }}>
      <LoadingSpinner />
    </div>
  )
});

export default function CMHeatmap() {
  const [days, setDays] = useState(30);

  const { data, isLoading } = useQuery({
    queryKey: ['cm-heatmap', days],
    queryFn: () => api.get(`/analytics/heatmap?days=${days}`).then(r => r.data.data),
  });

  const districts = data?.districtSummary || [];
  const geoPoints = data?.geoPoints || [];

  return (
    <CMDashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Map size={24} color="#1a73e8" />
            <span>District Heatmap</span>
          </h2>
          <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Geographic distribution of complaints across Delhi districts</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[7, 30, 90].map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              style={{
                border: '1px solid #dce4ec',
                backgroundColor: days === d ? '#1a73e8' : '#ffffff',
                color: days === d ? '#ffffff' : '#4a5568',
                fontWeight: 700,
                fontSize: 12,
                padding: '6px 14px',
                borderRadius: 6,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
              }}
            >
              Last {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div style={{ marginBottom: 24, backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <MapView geoPoints={geoPoints} />
      </div>

      {/* District Rankings */}
      {isLoading ? <LoadingSpinner /> : (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.02)', color: '#202124' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15, color: '#1a202c' }}>District Summary</h3>
          <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ backgroundColor: '#f7fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>District</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Total Complaints</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Critical</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#4a5568' }}>Complaint Density</th>
                </tr>
              </thead>
              <tbody>
                {districts.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: '#718096', padding: 40 }}>
                      No geographic data available yet
                    </td>
                  </tr>
                ) : (
                  districts.map((d: any, i: number) => {
                    const maxCount = districts[0]?.count || 1;
                    const pct = Math.round((d.count / maxCount) * 100);
                    return (
                      <tr key={i} style={{ borderBottom: i === districts.length - 1 ? 'none' : '1px solid #edf2f7' }}>
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: '#2d3748' }}>{d._id || 'Unknown'}</td>
                        <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1a202c' }}>{d.count}</td>
                        <td style={{ padding: '14px 16px' }}><span style={{ color: '#ef4444', fontWeight: 700 }}>{d.critical}</span></td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ flex: 1, height: 6, backgroundColor: '#edf2f7', borderRadius: 3 }}>
                              <div style={{ height: '100%', width: `${pct}%`, backgroundColor: pct > 70 ? '#ef4444' : pct > 40 ? '#f59e0b' : '#10b981', borderRadius: 3 }} />
                            </div>
                            <span style={{ fontSize: 11, color: '#718096', width: 30 }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </CMDashboardLayout>
  );
}
