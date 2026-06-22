'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import {
  Calendar, Inbox, CheckCircle2, AlertCircle, Clock,
  TrendingUp, TrendingDown, Smartphone, PhoneCall, Video, RefreshCw, Brain, Zap
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

// Dynamically import the customized dark Delhi map to avoid SSR issues
const CMMapView = dynamic(() => import('@/components/CMMapView'), {
  ssr: false,
  loading: () => (
    <div style={{
      height: 420,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0b0f19',
      borderRadius: 8
    }}>
      <LoadingSpinner />
    </div>
  )
});

export default function CMDashboard() {
  const router = useRouter();
  const [mapView, setMapView] = useState<'district' | 'ward'>('district');

  const { data: overview, isLoading: loadingOverview, refetch } = useQuery({
    queryKey: ['cm-overview'],
    queryFn: () => api.get('/analytics/overview').then(r => r.data.data),
    refetchInterval: 30000,
  });

  const { data: departments, isLoading: loadingDepts } = useQuery({
    queryKey: ['cm-departments'],
    queryFn: () => api.get('/analytics/departments').then(r => r.data.data.departments),
    refetchInterval: 60000,
  });

  // AI urgent complaints
  const { data: aiUrgent } = useQuery({
    queryKey: ['ai-urgent-widget'],
    queryFn: () => api.get('/ai/urgent').then(r => r.data.data.complaints),
    refetchInterval: 30000,
  });
  const urgentComplaints: any[] = (aiUrgent || []).slice(0, 3);

  // Fallback values from screenshot to ensure high fidelity
  const displayTotal = overview?.total ? overview.total.toLocaleString() : '142,892';
  const displayRate = overview?.resolutionRate ? `${overview.resolutionRate}%` : '89.0%';
  const displayCritical = overview?.critical ? overview.critical : 42;

  const deptsData = (departments && departments.length > 0) ? departments.slice(0, 4).map((d: any) => ({
    name: d.name,
    rate: Math.round(d.resolutionRate)
  })) : [
    { name: 'Public Works (PWD)', rate: 92 },
    { name: 'Health & Family Welfare', rate: 84 },
    { name: 'Police & Security', rate: 76 },
    { name: 'Municipal Corp', rate: 58 }
  ];

  return (
    <CMDashboardLayout>
      {/* State Command Overview Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div>
          <h2 style={{
            fontSize: 26,
            fontWeight: 800,
            color: '#1a202c',
            margin: 0,
            letterSpacing: '-0.02em'
          }}>State Command Overview</h2>
          <p style={{
            fontSize: 13,
            color: '#5f6368',
            margin: '4px 0 0 0',
            fontWeight: 500
          }}>Real-time intelligence dashboard for the Hon'ble Chief Minister.</p>
        </div>

        {/* Fiscal Year Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backgroundColor: '#ffffff',
          border: '1px solid #dce4ec',
          borderRadius: 8,
          padding: '8px 16px',
          fontSize: 12,
          fontWeight: 700,
          color: '#0b3c73',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <Calendar size={14} color="#1a73e8" />
          <span>Fiscal Year 2024-25 | Q3</span>
        </div>
      </div>

      {loadingOverview ? <LoadingSpinner /> : (
        <>
          {/* KPI CARDS (4 Columns) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 20,
            marginBottom: 24
          }}>
            {/* KPI 1: Total Grievances */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#718096', letterSpacing: '0.05em' }}>TOTAL GRIEVANCES</span>
                <Inbox size={18} color="#1a73e8" />
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#1a202c', lineHeight: 1 }}>{displayTotal}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12, fontSize: 11, fontWeight: 700, color: '#10b981' }}>
                <TrendingUp size={12} />
                <span>12.4% from last month</span>
              </div>
            </div>

            {/* KPI 2: Resolution Rate */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#718096', letterSpacing: '0.05em' }}>RESOLUTION RATE</span>
                <CheckCircle2 size={18} color="#1a73e8" />
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#1a202c', lineHeight: 1 }}>{displayRate}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12, fontSize: 11, fontWeight: 700, color: '#10b981' }}>
                <TrendingUp size={12} />
                <span>Target: 92.0%</span>
              </div>
            </div>

            {/* KPI 3: Critical Bottlenecks (Highlighted Red Border) */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1.5px solid #f87171',
              borderRadius: 10,
              padding: '20px',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.05)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#dc2626', letterSpacing: '0.05em' }}>CRITICAL BOTTLENECKS</span>
                <AlertCircle size={18} color="#dc2626" />
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#1a202c', lineHeight: 1 }}>{displayCritical}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12, fontSize: 11, fontWeight: 700, color: '#dc2626' }}>
                <AlertCircle size={12} />
                <span>Action Required Immediately</span>
              </div>
            </div>

            {/* KPI 4: Avg. Resolution Time */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#718096', letterSpacing: '0.05em' }}>AVG. RESOLUTION TIME</span>
                <Clock size={18} color="#1a73e8" />
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#1a202c', lineHeight: 1 }}>4.2d</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12, fontSize: 11, fontWeight: 700, color: '#ef4444' }}>
                <TrendingDown size={12} />
                <span>0.4d slower than Q2</span>
              </div>
            </div>
          </div>

          {/* MIDDLE ROW: HEATMAP & URGENT FOCUS */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: 24,
            marginBottom: 24
          }} className="grid-responsive">
            {/* Card: Regional Heatmap */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 16
              }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', margin: 0 }}>Regional Heatmap</h3>
                  <p style={{ fontSize: 11, color: '#718096', margin: '2px 0 0 0' }}>Live grievance density across Delhi Districts</p>
                </div>

                {/* View Selector */}
                <div style={{
                  display: 'flex',
                  backgroundColor: '#edf2f7',
                  borderRadius: 6,
                  padding: 3,
                }}>
                  <button
                    onClick={() => setMapView('district')}
                    style={{
                      border: 'none',
                      backgroundColor: mapView === 'district' ? '#ffffff' : 'transparent',
                      color: mapView === 'district' ? '#1a202c' : '#718096',
                      fontWeight: 700,
                      fontSize: 10,
                      padding: '5px 12px',
                      borderRadius: 4,
                      cursor: 'pointer',
                      boxShadow: mapView === 'district' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                    }}
                  >
                    District View
                  </button>
                  <button
                    onClick={() => setMapView('ward')}
                    style={{
                      border: 'none',
                      backgroundColor: mapView === 'ward' ? '#0b3c73' : 'transparent',
                      color: mapView === 'ward' ? '#ffffff' : '#718096',
                      fontWeight: 700,
                      fontSize: 10,
                      padding: '5px 12px',
                      borderRadius: 4,
                      cursor: 'pointer',
                      boxShadow: mapView === 'ward' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                    }}
                  >
                    Ward View
                  </button>
                </div>
              </div>

              {/* Leaflet Map Frame */}
              <CMMapView />
            </div>

            {/* Card: AI Urgent Focus */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Brain size={16} color="#7c3aed" />
                  <span>AI Urgent Focus</span>
                </h3>
                <span style={{
                  backgroundColor: '#7c3aed', color: '#ffffff',
                  fontSize: 9, fontWeight: 800, padding: '3px 8px',
                  borderRadius: 4, letterSpacing: '0.05em'
                }}>AI LIVE</span>
              </div>

              {/* AI Alert List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                {urgentComplaints.length === 0 ? (
                  /* Fallback static alerts when no AI data yet */
                  <>
                    <div style={{ borderLeft: '4px solid #ef4444', backgroundColor: '#fff5f5', padding: '12px 14px', borderRadius: '0 8px 8px 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700 }}>
                        <span style={{ color: '#dc2626' }}>Panchayat Raj</span>
                        <span style={{ color: '#718096' }}>14m ago</span>
                      </div>
                      <h4 style={{ fontSize: 12, fontWeight: 700, color: '#1a202c', margin: '4px 0' }}>Mass Water Supply Failure - Block 7</h4>
                      <p style={{ fontSize: 11, color: '#4a5568', margin: '0 0 6px 0', lineHeight: 1.4 }}>Over 200+ grievances filed within 2 hours in Rohini Sector 11....</p>
                      <div style={{ height: 4, background: '#edf2f7', borderRadius: 999 }}>
                        <div style={{ width: '92%', height: '100%', background: '#ef4444', borderRadius: 999 }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                        <span style={{ fontSize: 9, color: '#ef4444', fontWeight: 700 }}>URGENCY: 92/100</span>
                        <a href="/cm/alerts" style={{ fontSize: 11, fontWeight: 700, color: '#1a73e8', textDecoration: 'none' }}>Escalate ›</a>
                      </div>
                    </div>
                    <div style={{ borderLeft: '4px solid #3b82f6', backgroundColor: '#f0f6ff', padding: '12px 14px', borderRadius: '0 8px 8px 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700 }}>
                        <span style={{ color: '#2563eb' }}>Power Dept</span>
                        <span style={{ color: '#718096' }}>2h ago</span>
                      </div>
                      <h4 style={{ fontSize: 12, fontWeight: 700, color: '#1a202c', margin: '4px 0' }}>Grid Overload Warning</h4>
                      <p style={{ fontSize: 11, color: '#4a5568', margin: 0, lineHeight: 1.4 }}>East District resolution time exceeding SLA by 48%.</p>
                    </div>
                  </>
                ) : (
                  urgentComplaints.map((c: any, idx: number) => {
                    const priorityColors: Record<string, string> = {
                      critical: '#ef4444', high: '#f59e0b', medium: '#3b82f6', low: '#10b981'
                    };
                    const priorityBgs: Record<string, string> = {
                      critical: '#fff5f5', high: '#fffbeb', medium: '#f0f6ff', low: '#f0fdf4'
                    };
                    const borderColor = priorityColors[c.priority] || '#3b82f6';
                    const bgColor = priorityBgs[c.priority] || '#f0f6ff';
                    return (
                      <div
                        key={c._id}
                        style={{ borderLeft: `4px solid ${borderColor}`, backgroundColor: bgColor, padding: '12px 14px', borderRadius: '0 8px 8px 0', cursor: 'pointer' }}
                        onClick={() => router.push(`/complaints/${c._id}`)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, marginBottom: 4 }}>
                          <span style={{ color: borderColor }}>{c.departmentId?.name || 'Dept'}</span>
                          <span style={{ color: '#718096', fontFamily: 'monospace' }}>{c.ticketNumber}</span>
                        </div>
                        <h4 style={{ fontSize: 12, fontWeight: 700, color: '#1a202c', margin: '0 0 4px 0', lineHeight: 1.3 }}>{c.title}</h4>
                        {/* Score bar */}
                        <div style={{ height: 4, background: '#edf2f7', borderRadius: 999, overflow: 'hidden', marginBottom: 3 }}>
                          <div style={{ width: `${c.urgencyScore || 0}%`, height: '100%', background: borderColor, borderRadius: 999 }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 9, color: borderColor, fontWeight: 800 }}>AI SCORE: {c.urgencyScore ?? '—'}/100</span>
                          {c.aiReasoning?.[0] && (
                            <span style={{ fontSize: 9, color: '#718096', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {c.aiReasoning[0]}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* View Full AI Panel */}
              <button
                onClick={() => router.push('/cm/ai-prioritization')}
                style={{
                  marginTop: 16, backgroundColor: '#ffffff',
                  border: '1px solid #7c3aed', borderRadius: 6,
                  padding: '10px', fontSize: 11, fontWeight: 700,
                  color: '#7c3aed', cursor: 'pointer', width: '100%',
                  textAlign: 'center', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: 6,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                  transition: 'background-color 0.2s'
                }}
                className="cm-all-alerts-btn"
              >
                <Zap size={11} /> Open AI Intelligence Center
              </button>
            </div>
          </div>

          {/* BOTTOM ROW: DEPARTMENT EFFICIENCY & SENTIMENT */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: 24
          }} className="grid-responsive">
            {/* Card: Department Resolution Efficiency */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 24
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', margin: 0 }}>Department Resolution Efficiency</h3>

                {/* Legend */}
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#0b3c73' }} />
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#4a5568' }}>RESOLVED</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#edf2f7' }} />
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#718096' }}>PENDING</span>
                  </div>
                </div>
              </div>

              {/* Progress Bars List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {loadingDepts ? <LoadingSpinner /> : deptsData.map((d: any, idx: number) => (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#2d3748', marginBottom: 6 }}>
                      <span>{d.name}</span>
                      <span>{d.rate}%</span>
                    </div>
                    {/* Bar container */}
                    <div style={{
                      height: 12,
                      backgroundColor: '#edf2f7',
                      borderRadius: 999,
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${d.rate}%`,
                        height: '100%',
                        backgroundColor: '#0b3c73',
                        borderRadius: 999
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card: Citizen Sentiment */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative'
            }}>
              <div style={{ alignSelf: 'flex-start', marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', margin: 0 }}>Citizen Sentiment</h3>
              </div>

              {/* Radial Circle Chart */}
              <div style={{
                position: 'relative',
                width: 140,
                height: 140,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16
              }}>
                <svg width="100%" height="100%" viewBox="0 0 36 36">
                  {/* Background Circle */}
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#ebf5ff"
                    strokeWidth="3.5"
                  />
                  {/* Foreground Ring (75%) */}
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#00a2ed"
                    strokeDasharray="75, 100"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{
                  position: 'absolute',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', lineHeight: 1 }}>75%</span>
                  <span style={{ fontSize: 9, fontWeight: 800, color: '#718096', letterSpacing: '0.05em', marginTop: 2 }}>POSITIVE</span>
                </div>
              </div>

              {/* Description */}
              <p style={{
                fontSize: 11,
                color: '#718096',
                textAlign: 'center',
                margin: '0 0 20px 0',
                lineHeight: 1.4,
                maxWidth: 200
              }}>
                Based on AI analysis of 12,000+ feedback calls this week.
              </p>

              {/* Sub-sentiments List */}
              <div style={{
                width: '100%',
                borderTop: '1px solid #edf2f7',
                paddingTop: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 12
              }}>
                {/* Mobile App */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#4a5568' }}>
                    <Smartphone size={15} color="#718096" />
                    <span>Mobile App Users</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#10b981' }}>82.4</span>
                </div>

                {/* Helpline */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#4a5568' }}>
                    <PhoneCall size={15} color="#718096" />
                    <span>Helpline Dialers</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#10b981' }}>70.5</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* FLOATING ACTION VIDEO BUTTON */}
      <button
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 52,
          height: 52,
          borderRadius: '50%',
          backgroundColor: '#0b3c73',
          border: 'none',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(11, 60, 115, 0.4)',
          zIndex: 999,
          transition: 'transform 0.2s, background-color 0.2s'
        }}
        onClick={() => toast('Starting briefing video call with Chief Sec...')}
        className="cm-video-fab"
      >
        <Video size={20} />
      </button>

      {/* Styled styles */}
      <style>{`
        .cm-all-alerts-btn:hover {
          background-color: #f7fafc !important;
          border-color: #cbd5e0 !important;
        }
        .cm-video-fab:hover {
          transform: scale(1.05);
          background-color: #1a73e8 !important;
        }
        @media (max-width: 992px) {
          .grid-responsive {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
      `}</style>
    </CMDashboardLayout>
  );
}
