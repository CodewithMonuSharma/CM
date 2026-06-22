'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { Map, MapPin } from 'lucide-react';
import dynamic from 'next/dynamic';

const CMMapView = dynamic(() => import('@/components/CMMapView'), {
  ssr: false,
  loading: () => (
    <div style={{
      height: 500,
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

export default function CMGISMapping() {
  const { data } = useQuery({
    queryKey: ['cm-heatmap', 30],
    queryFn: () => api.get('/analytics/heatmap?days=30').then(r => r.data.data),
  });

  const geoPoints = data?.geoPoints || [];

  return (
    <CMDashboardLayout>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Map size={24} color="#1a73e8" />
          <span>GIS Mapping & Density Analysis</span>
        </h2>
        <p style={{ fontSize: 13, color: '#5f6368', margin: '4px 0 0 0' }}>Spatial mapping of grievances, hot spots, and density clusters across Delhi</p>
      </div>

      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: 20,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        marginBottom: 24
      }}>
        {/* Map view */}
        <CMMapView />
      </div>

      {/* Info panel */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: 24,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, color: '#1a202c', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <MapPin size={18} color="#1a73e8" />
          <span>Spatial Operations Details</span>
        </h3>
        <p style={{ fontSize: 13, color: '#4a5568', lineHeight: 1.6, margin: 0 }}>
          This interface plots all active and resolved complaints with geographic coordinates. Dense clusters (e.g. <b>North Delhi</b>) highlight systemic failures in utility pipelines and public works infrastructure. Low-density areas indicate prompt local officer response and resolutions within SLAs.
        </p>
      </div>
    </CMDashboardLayout>
  );
}
