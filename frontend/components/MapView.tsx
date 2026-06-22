'use client';
import { useEffect, useRef } from 'react';

interface GeoPoint {
  latitude: number;
  longitude: number;
  priority: string;
  status: string;
  ticketNumber: string;
  title: string;
  district?: string;
}

interface Props {
  geoPoints: GeoPoint[];
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#10b981',
};

export default function MapView({ geoPoints }: Props) {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Dynamically load Leaflet
    import('leaflet').then(L => {
      // Fix default icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      if (!containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [28.6139, 77.2090],
        zoom: 11,
        zoomControl: true,
      });
      mapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      // Add complaint markers
      geoPoints.forEach(point => {
        if (!point.latitude || !point.longitude) return;
        const color = PRIORITY_COLORS[point.priority] || '#3b82f6';

        const circleMarker = L.circleMarker([point.latitude, point.longitude], {
          radius: point.priority === 'critical' ? 10 : 7,
          fillColor: color,
          color: 'white',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        }).addTo(map);

        circleMarker.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 180px;">
            <div style="font-weight: 700; font-size: 13px; margin-bottom: 6px;">${point.title}</div>
            <div style="font-size: 11px; color: #6b7280; margin-bottom: 4px;">Ticket: ${point.ticketNumber}</div>
            <div style="font-size: 11px;">
              <span style="background: ${color}22; color: ${color}; padding: 2px 8px; border-radius: 999px; font-weight: 600; font-size: 10px;">
                ${point.priority.toUpperCase()}
              </span>
              <span style="margin-left: 6px; color: #6b7280;">${point.status.replace('_', ' ')}</span>
            </div>
            ${point.district ? `<div style="font-size: 10px; color: #9ca3af; margin-top: 4px;">${point.district}</div>` : ''}
          </div>
        `);
      });

      // If no geo points, show Delhi bounds
      if (geoPoints.filter(p => p.latitude && p.longitude).length === 0) {
        L.circleMarker([28.6139, 77.2090], { radius: 12, fillColor: '#3b82f6', color: 'white', weight: 2, fillOpacity: 0.6 })
          .addTo(map)
          .bindPopup('New Delhi — Central Location');
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [geoPoints]);

  return (
    <div style={{ position: 'relative' }}>
      <div ref={containerRef} style={{ height: 450, borderRadius: 12, border: '1px solid var(--color-border)', zIndex: 1 }} />
      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 16, right: 16, zIndex: 1000,
        background: 'rgba(17,24,39,0.95)', border: '1px solid var(--color-border)',
        borderRadius: 10, padding: '10px 14px', fontSize: 11,
      }}>
        <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--color-text-secondary)' }}>Priority</div>
        {Object.entries(PRIORITY_COLORS).map(([p, c]) => (
          <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
            <span style={{ textTransform: 'capitalize', color: 'var(--color-text-primary)' }}>{p}</span>
          </div>
        ))}
      </div>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    </div>
  );
}
