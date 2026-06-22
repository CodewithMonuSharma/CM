'use client';
import { useEffect, useRef } from 'react';

export default function CMMapView() {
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

      // Center map around Delhi
      const map = L.map(containerRef.current, {
        center: [28.6139, 77.2090],
        zoom: 10.5,
        zoomControl: false, // hide default zoom to match clean screenshot
        attributionControl: false,
      });
      mapRef.current = map;

      // CartoDB Dark Matter tile layer for the exact dark style shown in screenshot
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 18,
      }).addTo(map);

      // Add scatter points (yellow circles for grievance density)
      const mockPoints = [
        [28.65, 77.15], [28.63, 77.22], [28.68, 77.18], [28.61, 77.25],
        [28.59, 77.19], [28.64, 77.21], [28.67, 77.12], [28.58, 77.16],
        [28.71, 77.13], [28.70, 77.20], [28.62, 77.17], [28.66, 77.23],
        [28.60, 77.22], [28.57, 77.24], [28.69, 77.15], [28.65, 77.10],
        [28.64, 77.24], [28.63, 77.19], [28.68, 77.22], [28.62, 77.14],
        [28.72, 77.12], [28.55, 77.20], [28.61, 77.28], [28.59, 77.12],
        [28.66, 77.17], [28.65, 77.21], [28.67, 77.19], [28.63, 77.26],
        [28.60, 77.18], [28.64, 77.22], [28.68, 77.13], [28.58, 77.22],
        [28.73, 77.14], [28.70, 77.18], [28.62, 77.21], [28.66, 77.25],
        [28.59, 77.21], [28.56, 77.23], [28.69, 77.19], [28.65, 77.15],
        // Additional scatter density points
        [28.711, 77.123], [28.722, 77.135], [28.730, 77.112], [28.705, 77.145],
        [28.688, 77.132], [28.695, 77.155], [28.725, 77.160], [28.715, 77.105],
        [28.605, 77.212], [28.592, 77.218], [28.580, 77.225], [28.598, 77.202],
        [28.612, 77.195], [28.608, 77.205], [28.585, 77.210], [28.590, 77.222],
      ];

      mockPoints.forEach(coords => {
        L.circleMarker([coords[0], coords[1]], {
          radius: 3.5,
          fillColor: '#fbbf24', // Yellow color
          color: '#fbbf24',
          weight: 0.5,
          opacity: 0.8,
          fillOpacity: 0.5,
        }).addTo(map);
      });

      // NORTH DELHI - Red Marker (High density)
      const northDelhiMarker = L.circleMarker([28.73, 77.13], {
        radius: 7,
        fillColor: '#ef4444', // Red
        color: '#ffffff',
        weight: 1.5,
        opacity: 1,
        fillOpacity: 0.9,
      }).addTo(map);

      // Create permanent tooltip label matching the mockup screenshot
      northDelhiMarker.bindTooltip('<b>NORTH DELHI:</b><br/>842', {
        permanent: true,
        direction: 'bottom',
        className: 'cm-map-tooltip-red',
        offset: [0, 5]
      }).openTooltip();

      // NEW DELHI - Green Marker (Low density)
      const newDelhiMarker = L.circleMarker([28.59, 77.21], {
        radius: 7,
        fillColor: '#10b981', // Green
        color: '#ffffff',
        weight: 1.5,
        opacity: 1,
        fillOpacity: 0.9,
      }).addTo(map);

      newDelhiMarker.bindTooltip('<b>NEW DELHI:</b><br/>112', {
        permanent: true,
        direction: 'bottom',
        className: 'cm-map-tooltip-green',
        offset: [0, 5]
      }).openTooltip();
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative', height: 420, width: '100%', borderRadius: 8, overflow: 'hidden' }}>
      <div ref={containerRef} style={{ height: '100%', width: '100%' }} />

      {/* Legend inside the map overlay */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: '1px solid #e2e8f0',
        borderRadius: 8,
        padding: '10px 14px',
        zIndex: 400,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        fontFamily: "'Inter', sans-serif"
      }}>
        <div style={{ fontWeight: 700, fontSize: 11, color: '#4a5568', marginBottom: 6 }}>Grievance Density</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#ef4444', display: 'inline-block' }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: '#4a5568' }}>High (&gt;500)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#64748b', display: 'inline-block' }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: '#4a5568' }}>Medium (200-500)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: '#4a5568' }}>Low (&lt;200)</span>
          </div>
        </div>
      </div>

      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <style>{`
        /* Style Map Tooltips to match image exactly */
        .cm-map-tooltip-red {
          background-color: #ffffff !important;
          color: #202124 !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 4px !important;
          padding: 4px 8px !important;
          font-size: 10px !important;
          font-family: 'Inter', sans-serif !important;
          font-weight: 500 !important;
          text-align: center !important;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15) !important;
        }
        .cm-map-tooltip-red::before {
          border-bottom-color: #ffffff !important;
        }
        
        .cm-map-tooltip-green {
          background-color: #ffffff !important;
          color: #202124 !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 4px !important;
          padding: 4px 8px !important;
          font-size: 10px !important;
          font-family: 'Inter', sans-serif !important;
          font-weight: 500 !important;
          text-align: center !important;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15) !important;
        }
        .cm-map-tooltip-green::before {
          border-bottom-color: #ffffff !important;
        }
        
        .leaflet-container {
          background-color: #0b0f19 !important;
        }
      `}</style>
    </div>
  );
}
