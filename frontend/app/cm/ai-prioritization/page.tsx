'use client';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import {
  Brain, Zap, AlertTriangle, TrendingUp, BarChart2,
  RefreshCw, CheckCircle2, Clock, MapPin, ChevronRight,
  Activity, Shield, Target
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const PRIORITY_CONFIG = {
  critical: { color: '#dc2626', bg: '#fff1f2', border: '#fecaca', label: 'CRITICAL', dot: '#ef4444' },
  high:     { color: '#d97706', bg: '#fffbeb', border: '#fde68a', label: 'HIGH',     dot: '#f59e0b' },
  medium:   { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', label: 'MEDIUM',   dot: '#3b82f6' },
  low:      { color: '#059669', bg: '#f0fdf4', border: '#a7f3d0', label: 'LOW',      dot: '#10b981' },
};

// Urgency score bar
function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? '#dc2626' : score >= 55 ? '#f59e0b' : score >= 30 ? '#3b82f6' : '#10b981';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
      <div style={{ flex: 1, height: 5, backgroundColor: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{
          width: `${score}%`, height: '100%', backgroundColor: color,
          borderRadius: 999, transition: 'width 0.6s ease',
        }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 800, color, minWidth: 28 }}>{score}</span>
    </div>
  );
}

// Priority badge
function PriorityBadge({ priority }: { priority: string }) {
  const cfg = PRIORITY_CONFIG[priority as keyof typeof PRIORITY_CONFIG] || PRIORITY_CONFIG.medium;
  return (
    <span style={{
      fontSize: 9, fontWeight: 800, letterSpacing: '0.06em',
      padding: '3px 8px', borderRadius: 4,
      color: cfg.color, backgroundColor: cfg.bg, border: `1px solid ${cfg.border}`,
    }}>{cfg.label}</span>
  );
}

export default function AIPrioritizationPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [analyzing, setAnalyzing] = useState<string | null>(null);

  // Fetch urgent AI-ranked complaints
  const { data: urgentData, isLoading: loadingUrgent, refetch } = useQuery({
    queryKey: ['ai-urgent'],
    queryFn: () => api.get('/ai/urgent').then(r => r.data.data.complaints),
    refetchInterval: 30000,
  });

  // Fetch AI stats
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['ai-stats'],
    queryFn: () => api.get('/ai/stats').then(r => r.data.data),
    refetchInterval: 60000,
  });

  const complaints: any[] = urgentData || [];
  const dist = stats?.distribution || { critical: 0, high: 0, medium: 0, low: 0 };
  const total = dist.critical + dist.high + dist.medium + dist.low || 1;

  const handleReanalyze = async (id: string) => {
    setAnalyzing(id);
    try {
      await api.post(`/complaints/${id}/ai-analyze`);
      toast.success('AI re-analysis complete');
      refetch();
    } catch {
      toast.error('Re-analysis failed');
    } finally {
      setAnalyzing(null);
    }
  };

  return (
    <CMDashboardLayout>
      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(124,58,237,0.35)',
            }}>
              <Brain size={18} color="#fff" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1a202c', margin: 0, letterSpacing: '-0.02em' }}>
              AI Prioritization Engine
            </h1>
            <span style={{
              fontSize: 9, fontWeight: 800, letterSpacing: '0.06em',
              padding: '4px 8px', borderRadius: 4,
              backgroundColor: '#7c3aed', color: '#fff',
            }}>LIVE</span>
          </div>
          <p style={{ fontSize: 13, color: '#718096', margin: 0, fontWeight: 500 }}>
            Automatically scoring, ranking and routing every complaint using multi-signal urgency analysis.
          </p>
        </div>
        <button
          onClick={() => { refetch(); toast.success('Feed refreshed'); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 8,
            border: '1px solid #7c3aed', background: 'rgba(124,58,237,0.06)',
            color: '#7c3aed', fontSize: 12, fontWeight: 700, cursor: 'pointer',
          }}
        >
          <RefreshCw size={13} /> Refresh Feed
        </button>
      </div>

      {/* ── STATS ROW ────────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'AI ANALYZED', value: stats?.totalAnalyzed ?? '—', icon: Brain, color: '#7c3aed', bg: 'rgba(124,58,237,0.08)' },
          { label: 'AVG URGENCY SCORE', value: stats?.avgUrgencyScore ? `${stats.avgUrgencyScore}/100` : '—', icon: Activity, color: '#2563eb', bg: 'rgba(37,99,235,0.08)' },
          { label: 'CRITICAL FLAGS', value: dist.critical, icon: AlertTriangle, color: '#dc2626', bg: 'rgba(220,38,38,0.08)' },
          { label: 'UNSCORED', value: stats?.unscored ?? '—', icon: Target, color: '#d97706', bg: 'rgba(217,119,6,0.08)' },
        ].map((s, i) => (
          <div key={i} style={{
            backgroundColor: '#fff', border: '1px solid #e2e8f0',
            borderRadius: 10, padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}>
            {loadingStats ? <LoadingSpinner /> : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#718096', letterSpacing: '0.05em' }}>{s.label}</span>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <s.icon size={14} color={s.color} />
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#1a202c', lineHeight: 1 }}>{s.value}</div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* ── MAIN GRID ────────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }} className="ai-grid-responsive">

        {/* LEFT: Urgent Queue */}
        <div style={{
          backgroundColor: '#fff', border: '1px solid #e2e8f0',
          borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', margin: 0 }}>
                ⚡ AI Urgent Queue
              </h2>
              <p style={{ fontSize: 11, color: '#718096', margin: '2px 0 0 0' }}>
                Top complaints ranked by urgency score — highest first
              </p>
            </div>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '3px 10px',
              borderRadius: 999, backgroundColor: '#fef3c7', color: '#92400e',
              border: '1px solid #fde68a',
            }}>TOP {Math.min(complaints.length, 20)}</span>
          </div>

          {loadingUrgent ? <div style={{ padding: '40px 0', display: 'flex', justifyContent: 'center' }}><LoadingSpinner /></div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {complaints.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#718096', fontSize: 13 }}>
                  <Shield size={32} style={{ marginBottom: 8, opacity: 0.4 }} />
                  <div>No urgent complaints at this moment.</div>
                </div>
              ) : complaints.map((c: any, idx: number) => {
                const cfg = PRIORITY_CONFIG[c.priority as keyof typeof PRIORITY_CONFIG] || PRIORITY_CONFIG.medium;
                return (
                  <div
                    key={c._id}
                    style={{
                      borderLeft: `4px solid ${cfg.dot}`,
                      backgroundColor: cfg.bg,
                      padding: '14px 16px',
                      borderRadius: '0 10px 10px 0',
                      cursor: 'pointer',
                      transition: 'transform 0.15s, box-shadow 0.15s',
                    }}
                    className="ai-card-hover"
                    onClick={() => router.push(`/complaints/${c._id}`)}
                  >
                    {/* Row 1: Rank + Ticket + Priority + Dept */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{
                          width: 22, height: 22, borderRadius: '50%',
                          background: cfg.dot, color: '#fff',
                          fontSize: 10, fontWeight: 800,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}>{idx + 1}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#718096', fontFamily: 'monospace' }}>
                          {c.ticketNumber}
                        </span>
                        <PriorityBadge priority={c.priority} />
                      </div>
                      <span style={{ fontSize: 10, color: '#a0aec0', fontWeight: 600 }}>
                        {c.departmentId?.name || 'Unassigned'}
                      </span>
                    </div>

                    {/* Row 2: Title */}
                    <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1a202c', margin: '0 0 4px 0', lineHeight: 1.4 }}>
                      {c.title}
                    </h3>

                    {/* Row 3: Urgency score bar */}
                    <ScoreBar score={c.urgencyScore ?? 0} />

                    {/* Row 4: AI Reasoning chips */}
                    {c.aiReasoning && c.aiReasoning.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                        {c.aiReasoning.slice(0, 2).map((r: string, ri: number) => (
                          <span key={ri} style={{
                            fontSize: 10, padding: '2px 8px',
                            borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.06)',
                            color: '#4a5568', fontWeight: 600, maxWidth: 260,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>{r}</span>
                        ))}
                      </div>
                    )}

                    {/* Row 5: Footer meta */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 10, color: '#a0aec0' }}>
                        {c.district && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <MapPin size={10} /> {c.district}
                          </span>
                        )}
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Clock size={10} /> {new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleReanalyze(c._id); }}
                          disabled={analyzing === c._id}
                          style={{
                            fontSize: 10, fontWeight: 700, padding: '3px 8px',
                            borderRadius: 4, border: '1px solid #cbd5e0',
                            background: '#fff', color: '#4a5568', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 3,
                            opacity: analyzing === c._id ? 0.6 : 1,
                          }}
                        >
                          <RefreshCw size={9} />
                          {analyzing === c._id ? 'Analyzing...' : 'Re-analyze'}
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); router.push(`/complaints/${c._id}`); }}
                          style={{
                            fontSize: 10, fontWeight: 700, padding: '3px 8px',
                            borderRadius: 4, border: '1px solid #7c3aed',
                            background: 'rgba(124,58,237,0.08)', color: '#7c3aed', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 3,
                          }}
                        >
                          View <ChevronRight size={9} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Priority Distribution */}
          <div style={{
            backgroundColor: '#fff', border: '1px solid #e2e8f0',
            borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1a202c', margin: '0 0 16px 0' }}>
              Priority Distribution
            </h3>
            {loadingStats ? <LoadingSpinner /> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(['critical', 'high', 'medium', 'low'] as const).map(p => {
                  const cfg = PRIORITY_CONFIG[p];
                  const count = dist[p] || 0;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={p}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                        <span style={{ color: cfg.color, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.dot, display: 'inline-block' }} />
                          {cfg.label}
                        </span>
                        <span style={{ color: '#4a5568' }}>{count} <span style={{ color: '#a0aec0', fontWeight: 500 }}>({pct}%)</span></span>
                      </div>
                      <div style={{ height: 8, backgroundColor: '#edf2f7', borderRadius: 999, overflow: 'hidden' }}>
                        <div style={{
                          width: `${pct}%`, height: '100%',
                          backgroundColor: cfg.dot, borderRadius: 999,
                          transition: 'width 0.8s ease',
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* How the AI Works */}
          <div style={{
            backgroundColor: '#fff', border: '1px solid #e2e8f0',
            borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1a202c', margin: '0 0 14px 0' }}>
              🧠 How AI Scores Work
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { icon: Zap, color: '#dc2626', label: 'Keyword Severity', desc: 'Scans title + description for 60+ urgency keywords across 3 tiers', pts: '40 pts' },
                { icon: BarChart2, color: '#2563eb', label: 'Category Signal', desc: 'Uses default priority set by category administrators', pts: '30 pts' },
                { icon: MapPin, color: '#7c3aed', label: 'Geo-Cluster Boost', desc: '3+ similar complaints within 500m in 2 hours → auto-escalate', pts: '20 pts' },
                { icon: TrendingUp, color: '#059669', label: 'Evidence Boost', desc: 'GPS coordinates + photo evidence raise confidence score', pts: '10 pts' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                    background: `${item.color}15`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <item.icon size={13} color={item.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#2d3748' }}>{item.label}</span>
                      <span style={{ fontSize: 10, fontWeight: 800, color: item.color }}>{item.pts}</span>
                    </div>
                    <p style={{ fontSize: 10, color: '#718096', margin: '2px 0 0 0', lineHeight: 1.4 }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Score legend */}
            <div style={{ borderTop: '1px solid #edf2f7', marginTop: 14, paddingTop: 12 }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: '#718096', margin: '0 0 8px 0', letterSpacing: '0.05em' }}>SCORE → PRIORITY</p>
              {[
                { range: '≥ 80', priority: 'Critical', color: '#dc2626' },
                { range: '55–79', priority: 'High', color: '#d97706' },
                { range: '30–54', priority: 'Medium', color: '#2563eb' },
                { range: '< 30', priority: 'Low', color: '#059669' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                  <span style={{ fontFamily: 'monospace', color: '#4a5568', fontWeight: 600 }}>{s.range}</span>
                  <span style={{ fontWeight: 700, color: s.color }}>{s.priority}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Confidence */}
          <div style={{
            background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            borderRadius: 12, padding: 20,
            color: '#fff',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <CheckCircle2 size={16} color="rgba(255,255,255,0.8)" />
              <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.9 }}>AI COVERAGE</span>
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1, marginBottom: 4 }}>
              {stats?.totalAnalyzed ? Math.round((stats.totalAnalyzed / (stats.totalAnalyzed + (stats.unscored || 0))) * 100) : 0}%
            </div>
            <p style={{ fontSize: 11, opacity: 0.7, margin: '0 0 12px 0', lineHeight: 1.4 }}>
              of all complaints have been AI-scored
            </p>
            <div style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{
                width: `${stats?.totalAnalyzed ? Math.round((stats.totalAnalyzed / (stats.totalAnalyzed + (stats.unscored || 0))) * 100) : 0}%`,
                height: '100%', backgroundColor: '#fff', borderRadius: 999,
                transition: 'width 0.8s ease',
              }} />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .ai-card-hover:hover {
          transform: translateX(3px);
          box-shadow: 2px 2px 12px rgba(0,0,0,0.06);
        }
        @media (max-width: 992px) {
          .ai-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </CMDashboardLayout>
  );
}
