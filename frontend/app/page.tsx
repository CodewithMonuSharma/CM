'use client';
import Link from 'next/link';
import {
  FileText, MapPin, Shield, BarChart3, AlertTriangle, CheckCircle,
  Clock, Users, Smartphone, PhoneCall, Globe, Activity, ArrowRight, Send
} from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function LandingPage() {
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0, critical: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/overview').then(res => {
      const d = res.data.data;
      setStats({
        total: d.total,
        resolved: d.resolved + d.closed,
        pending: d.pending,
        critical: d.critical
      });
    }).catch(() => {
      setStats({ total: 142892, resolved: 127173, pending: 15677, critical: 42 });
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f8fc',
      color: '#202124',
      fontFamily: "'Inter', -apple-system, sans-serif"
    }}>
      {/* NAVBAR */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 48px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: '#0b3c73',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Shield size={16} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 16, color: '#0b3c73', letterSpacing: '-0.02em' }}>Grievance Intelligence</span>
        </div>

        {/* Links */}
        <div style={{ display: 'flex', gap: 28, fontSize: 13, fontWeight: 600 }}>
          <Link href="/citizen" style={{ color: '#4a5568', textDecoration: 'none' }}>Citizens</Link>
          <Link href="/officer" style={{ color: '#4a5568', textDecoration: 'none' }}>Officers</Link>
          <Link href="/cm" style={{ color: '#4a5568', textDecoration: 'none' }}>CM Office</Link>
          <Link href="/cm/regional" style={{ color: '#4a5568', textDecoration: 'none' }}>Analytics</Link>
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link href="/complaints/create" style={{
            backgroundColor: '#0b3c73',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 12,
            padding: '8px 18px',
            borderRadius: 6,
            textDecoration: 'none',
            boxShadow: '0 2px 4px rgba(11,60,115,0.15)'
          }}>Submit a Grievance</Link>
          <Link href="/login" style={{
            border: '1px solid #cbd5e0',
            backgroundColor: '#ffffff',
            color: '#4a5568',
            fontWeight: 700,
            fontSize: 12,
            padding: '8px 18px',
            borderRadius: 6,
            textDecoration: 'none'
          }}>Login</Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section style={{
        padding: '80px 48px 80px',
        maxWidth: 1200,
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: 48,
        alignItems: 'center'
      }} className="grid-responsive">
        {/* Left Column Content */}
        <div>
          {/* Official command center tag */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            backgroundColor: '#ebf5ff',
            borderRadius: 6,
            fontSize: 10,
            fontWeight: 800,
            color: '#1a73e8',
            letterSpacing: '0.05em',
            marginBottom: 20
          }}>
            <span>OFFICIAL COMMAND CENTER</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(32px, 4.5vw, 54px)',
            fontWeight: 850,
            lineHeight: 1.15,
            color: '#1a202c',
            marginBottom: 20,
            letterSpacing: '-0.03em'
          }}>
            Direct Intelligence for Better Governance
          </h1>

          <p style={{
            fontSize: 15,
            color: '#4a5568',
            lineHeight: 1.7,
            marginBottom: 32,
            fontWeight: 500
          }}>
            A unified command center for citizen voices and executive oversight. Streamlining accountability across Delhi's government departments with real-time data and actionable insights.
          </p>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 40 }}>
            <Link href="/complaints/create" style={{
              backgroundColor: '#0b3c73',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 14,
              padding: '14px 28px',
              borderRadius: 8,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 10px rgba(11,60,115,0.2)'
            }}>
              <span>Submit a Grievance</span>
            </Link>
            <Link href="/cm" style={{
              border: '1px solid #cbd5e0',
              backgroundColor: '#ffffff',
              color: '#4a5568',
              fontWeight: 700,
              fontSize: 14,
              padding: '14px 28px',
              borderRadius: 8,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
            }}>
              <span>View CM Dashboard</span>
            </Link>
          </div>

          {/* Trust Tag */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {[
                { label: 'A', bg: '#f56565' },
                { label: 'D', bg: '#4299e1' },
                { label: 'K', bg: '#48bb78' },
                { label: 'M', bg: '#ed8936' }
              ].map((av, index) => (
                <div
                  key={index}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: av.bg,
                    border: '2px solid #ffffff',
                    marginLeft: index === 0 ? 0 : -8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: 9,
                    fontWeight: 700,
                    zIndex: 4 - index
                  }}
                >
                  {av.label}
                </div>
              ))}
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#718096' }}>Trusted by 2.4M+ citizens across 11 districts</span>
          </div>
        </div>

        {/* Right Column Graphic */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          padding: 24,
          boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
          position: 'relative'
        }}>
          {/* Mockup Dashboard Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Top row bars */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ height: 40, backgroundColor: '#f7fafc', border: '1px solid #edf2f7', borderRadius: 8, padding: 8 }}>
                  <div style={{ width: '40%', height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, marginBottom: 6 }} />
                  <div style={{ width: '70%', height: 10, backgroundColor: i === 2 ? '#10b981' : '#0b3c73', borderRadius: 3 }} />
                </div>
              ))}
            </div>
            {/* Big chart mock */}
            <div style={{ height: 160, backgroundColor: '#f7fafc', border: '1px solid #edf2f7', borderRadius: 8, padding: 16, display: 'flex', alignItems: 'flex-end', justifyItems: 'space-between', gap: 12 }}>
              {[60, 80, 45, 90, 70, 85, 55, 95].map((val, idx) => (
                <div key={idx} style={{ flex: 1, height: `${val}%`, backgroundColor: idx % 2 === 0 ? '#0b3c73' : '#3182ce', borderRadius: '4px 4px 0 0' }} />
              ))}
            </div>
            {/* Bottom details tag overlay */}
            <div style={{
              backgroundColor: '#ffffff',
              border: '1.5px solid #edf2f7',
              borderRadius: 10,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
            }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: '#e1effe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={14} color="#1a73e8" />
              </div>
              <div>
                <div style={{ fontSize: 9, fontWeight: 700, color: '#718096', letterSpacing: '0.05em' }}>EAST DELHI</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#2d3748' }}>99.2% Resolution Rate in East Delhi</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAKEHOLDERS SEGMENT CARDS */}
      <section style={{ padding: '80px 48px', backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 54 }}>
            <h2 style={{ fontSize: 28, fontWeight: 850, color: '#1a202c', letterSpacing: '-0.02em' }}>
              Empowering Every Stakeholder in the Governance Ecosystem
            </h2>
            <p style={{ fontSize: 14, color: '#5f6368', marginTop: 8, maxWidth: 600, margin: '8px auto 0', fontWeight: 500, lineHeight: 1.5 }}>
              A specialized interface tailored for every role, ensuring transparency from ground reports to executive decisions.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }} className="grid-responsive">
            {/* Card 1: For Citizens */}
            <div style={{
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 4px rgba(0,0,0,0.01)'
            }}>
              {/* Image SVG wrapper */}
              <div style={{ height: 160, background: 'linear-gradient(135deg, #e1effe, #c3ddfd)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
                  {/* Stylized road and bus */}
                  <rect x="10" y="55" width="100" height="8" rx="4" fill="#a4cafe" />
                  <rect x="25" y="25" width="70" height="30" rx="6" fill="#1c64f2" />
                  <rect x="30" y="30" width="16" height="12" rx="2" fill="#ffffff" />
                  <rect x="52" y="30" width="16" height="12" rx="2" fill="#ffffff" />
                  <rect x="74" y="30" width="16" height="12" rx="2" fill="#ffffff" />
                  <circle cx="42" cy="60" r="8" fill="#111928" />
                  <circle cx="78" cy="60" r="8" fill="#111928" />
                  <circle cx="42" cy="60" r="3" fill="#ffffff" />
                  <circle cx="78" cy="60" r="3" fill="#ffffff" />
                </svg>
              </div>
              <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: '#1a73e8', letterSpacing: '0.05em', marginBottom: 6, display: 'block' }}>FOR CITIZENS</span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1a202c', marginBottom: 10 }}>Fast-Track Accountability</h3>
                <p style={{ fontSize: 13, color: '#4a5568', lineHeight: 1.6, marginBottom: 20, flex: 1 }}>
                  Simplified complaint submission with real-time tracking, SMS updates, and a guaranteed feedback loop to ensure your voice is heard.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <Link href="/complaints/create" style={{ fontSize: 12, fontWeight: 700, color: '#1a73e8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Submit Evidence Upload</span>
                    <ArrowRight size={12} />
                  </Link>
                  <Link href="/citizen" style={{ fontSize: 12, fontWeight: 700, color: '#1a73e8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Live Status Dashboard</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Card 2: For Officers */}
            <div style={{
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 4px rgba(0,0,0,0.01)'
            }}>
              <div style={{ height: 160, background: 'linear-gradient(135deg, #e7faf3, #c6f6e5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
                  {/* Stylized computer with desk work */}
                  <rect x="20" y="65" width="80" height="6" rx="3" fill="#a855f7" opacity="0.3" />
                  <rect x="30" y="15" width="60" height="42" rx="4" fill="#047857" />
                  <rect x="34" y="19" width="52" height="30" rx="2" fill="#ffffff" />
                  <rect x="54" y="57" width="12" height="12" fill="#374151" />
                  <rect x="44" y="68" width="32" height="4" fill="#1f2937" />
                  {/* Task tick mocks */}
                  <circle cx="44" cy="27" r="4" fill="#10b981" />
                  <circle cx="44" cy="37" r="4" fill="#10b981" />
                  <rect x="52" y="25" width="24" height="4" rx="2" fill="#e2e8f0" />
                  <rect x="52" y="35" width="18" height="4" rx="2" fill="#e2e8f0" />
                </svg>
              </div>
              <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: '#047857', letterSpacing: '0.05em', marginBottom: 6, display: 'block' }}>FOR OFFICERS</span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1a202c', marginBottom: 10 }}>Smart Task Management</h3>
                <p style={{ fontSize: 13, color: '#4a5568', lineHeight: 1.6, marginBottom: 20, flex: 1 }}>
                  Automatic prioritization of grievances based on urgency and department capacity. No more paperwork—just clear, actionable task lists.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <Link href="/officer" style={{ fontSize: 12, fontWeight: 700, color: '#047857', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Smart Routing System</span>
                    <ArrowRight size={12} />
                  </Link>
                  <Link href="/officer" style={{ fontSize: 12, fontWeight: 700, color: '#047857', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Automated Escalations</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Card 3: For CM Office */}
            <div style={{
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 4px rgba(0,0,0,0.01)'
            }}>
              <div style={{ height: 160, background: 'linear-gradient(135deg, #fef3c7, #fde68a)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
                  {/* Stylized analytics screen wall */}
                  <rect x="15" y="15" width="90" height="52" rx="6" fill="#1e293b" />
                  <rect x="20" y="20" width="38" height="20" rx="3" fill="#334155" />
                  <rect x="62" y="20" width="38" height="20" rx="3" fill="#334155" />
                  <rect x="20" y="44" width="80" height="18" rx="3" fill="#475569" />
                  {/* Little bar elements */}
                  <rect x="25" y="28" width="14" height="4" rx="2" fill="#fbbf24" />
                  <rect x="67" y="28" width="10" height="4" rx="2" fill="#ef4444" />
                  <circle cx="30" cy="53" r="4" fill="#10b981" />
                  <circle cx="50" cy="53" r="4" fill="#fbbf24" />
                  <circle cx="70" cy="53" r="4" fill="#ef4444" />
                </svg>
              </div>
              <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: '#d97706', letterSpacing: '0.05em', marginBottom: 6, display: 'block' }}>FOR CM OFFICE</span>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1a202c', marginBottom: 10 }}>City-Wide Oversight</h3>
                <p style={{ fontSize: 13, color: '#4a5568', lineHeight: 1.6, marginBottom: 20, flex: 1 }}>
                  Real-time heatmaps, department performance rankings, and critical alerts allowing leadership to make data-driven decisions at a glance.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <Link href="/cm/regional" style={{ fontSize: 12, fontWeight: 700, color: '#d97706', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>District Heatmaps</span>
                    <ArrowRight size={12} />
                  </Link>
                  <Link href="/cm" style={{ fontSize: 12, fontWeight: 700, color: '#d97706', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>Executive Analytics</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRANSPARENCY SECTION */}
      <section style={{ padding: '80px 48px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 48,
          alignItems: 'center'
        }} className="grid-responsive">
          {/* Left Columns Feature Grid */}
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 850, color: '#1a202c', letterSpacing: '-0.02em', marginBottom: 12 }}>
              Built for Transparency & Performance
            </h2>
            <p style={{ fontSize: 14, color: '#5f6368', marginBottom: 36, lineHeight: 1.5, fontWeight: 500 }}>
              Our platform moves beyond simple reporting to provide a complete intelligence layer for city management.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Feature 1: Smart Routing */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 18 }}>
                <div style={{ width: 32, height: 32, borderRadius: 6, backgroundColor: '#ebf5ff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                  <MapPin size={16} color="#1a73e8" />
                </div>
                <h4 style={{ fontSize: 13, fontWeight: 800, color: '#1a202c', marginBottom: 6 }}>Smart Routing</h4>
                <p style={{ fontSize: 11, color: '#4a5568', lineHeight: 1.5, margin: 0 }}>
                  Automated categorization and assignment to the right department using geolocated location tagging.
                </p>
              </div>

              {/* Feature 2: Lifecycle Tracking */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 18 }}>
                <div style={{ width: 32, height: 32, borderRadius: 6, backgroundColor: '#ebf5ff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                  <Activity size={16} color="#1a73e8" />
                </div>
                <h4 style={{ fontSize: 13, fontWeight: 800, color: '#1a202c', marginBottom: 6 }}>Lifecycle Tracking</h4>
                <p style={{ fontSize: 11, color: '#4a5568', lineHeight: 1.5, margin: 0 }}>
                  Monitor every stage from 'Open' to 'Resolved' with full audit trail and timestamped evidence.
                </p>
              </div>

              {/* Feature 3: District Heatmaps */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 18 }}>
                <div style={{ width: 32, height: 32, borderRadius: 6, backgroundColor: '#ebf5ff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                  <Globe size={16} color="#1a73e8" />
                </div>
                <h4 style={{ fontSize: 13, fontWeight: 800, color: '#1a202c', marginBottom: 6 }}>District Heatmaps</h4>
                <p style={{ fontSize: 11, color: '#4a5568', lineHeight: 1.5, margin: 0 }}>
                  Visual intelligence to identify and address grievance hotspots across all of Delhi's administrative zones.
                </p>
              </div>

              {/* Feature 4: Escalation Engine */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 18 }}>
                <div style={{ width: 32, height: 32, borderRadius: 6, backgroundColor: '#ebf5ff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                  <AlertTriangle size={16} color="#1a73e8" />
                </div>
                <h4 style={{ fontSize: 13, fontWeight: 800, color: '#1a202c', marginBottom: 6 }}>Escalation Engine</h4>
                <p style={{ fontSize: 11, color: '#4a5568', lineHeight: 1.5, margin: 0 }}>
                  Automatic triggers escalate deferred complaints to senior leadership based on pre-defined SLAs.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column Tablet Mockup */}
          <div style={{
            backgroundColor: '#dce4ec',
            borderRadius: 20,
            padding: 16,
            boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Tablet Inner Screen Mockup */}
            <div style={{
              backgroundColor: '#0a0f1d',
              borderRadius: 12,
              width: '100%',
              height: 280,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              fontFamily: 'monospace',
              color: '#38bdf8',
              fontSize: 10
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: 8 }}>
                <span>[GRIEVANCE INTELLIGENCE SYSTEM]</span>
                <span style={{ color: '#10b981' }}>SYS_OK</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, flex: 1, padding: '12px 0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span>&gt; LOADING REGIONAL METRICS...</span>
                  <span style={{ color: '#ffffff' }}>TOTAL_ACTIVE: 142,892</span>
                  <span style={{ color: '#10b981' }}>SLA_COMPLIANCE: 89.0%</span>
                  <span style={{ color: '#ef4444' }}>CRITICAL_BOTTLENECK: 42</span>
                </div>
                {/* Visual donut graph representation */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="60" height="60" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e293b" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#00a2ed" strokeWidth="3" strokeDasharray="75 100" />
                  </svg>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #1e293b', paddingTop: 8, color: '#64748b' }}>
                <span>NCT_DELHI_V2.0</span>
                <span>SECURE_SHELL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESOLUTION PIPELINE FLOWCHART */}
      <section style={{ padding: '80px 48px', backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 54 }}>
            <h2 style={{ fontSize: 28, fontWeight: 850, color: '#1a202c', letterSpacing: '-0.02em' }}>The Resolution Pipeline</h2>
            <p style={{ fontSize: 13, color: '#718096', marginTop: 6, fontWeight: 500 }}>
              A simplified 3-step process to ensure citizen satisfaction and governmental accountability.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative' }}>
            {/* Connecting line */}
            <div style={{
              position: 'absolute',
              top: 24,
              left: '10%',
              right: '10%',
              height: 2,
              backgroundColor: '#e2e8f0',
              zIndex: 1
            }} />

            {/* Step 1 */}
            <div style={{ width: '28%', textAlign: 'center', zIndex: 2, position: 'relative' }}>
              <div style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                backgroundColor: '#0b3c73',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 800,
                margin: '0 auto 16px',
                boxShadow: '0 4px 10px rgba(11,60,115,0.2)'
              }}>1</div>
              <h4 style={{ fontSize: 14, fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>Submit</h4>
              <p style={{ fontSize: 11, color: '#718096', lineHeight: 1.5, margin: 0 }}>
                Citizens file grievances via web or mobile portal with photos and data location markers.
              </p>
            </div>

            {/* Step 2 */}
            <div style={{ width: '28%', textAlign: 'center', zIndex: 2, position: 'relative' }}>
              <div style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                backgroundColor: '#0b3c73',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 800,
                margin: '0 auto 16px',
                boxShadow: '0 4px 10px rgba(11,60,115,0.2)'
              }}>2</div>
              <h4 style={{ fontSize: 14, fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>Track</h4>
              <p style={{ fontSize: 11, color: '#718096', lineHeight: 1.5, margin: 0 }}>
                Real-time status updates as the complaint is routed, assigned, and processed by officers.
              </p>
            </div>

            {/* Step 3 */}
            <div style={{ width: '28%', textAlign: 'center', zIndex: 2, position: 'relative' }}>
              <div style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                backgroundColor: '#0b3c73',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 800,
                margin: '0 auto 16px',
                boxShadow: '0 4px 10px rgba(11,60,115,0.2)'
              }}>3</div>
              <h4 style={{ fontSize: 14, fontWeight: 800, color: '#1a202c', marginBottom: 8 }}>Resolve</h4>
              <p style={{ fontSize: 11, color: '#718096', lineHeight: 1.5, margin: 0 }}>
                Complaint closed only after citizen verification of evidence-backed resolution proofs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER CARD */}
      <section style={{ padding: '40px 48px 80px', backgroundColor: '#ffffff' }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          backgroundColor: '#0b3c73',
          borderRadius: 16,
          padding: '48px',
          color: '#ffffff',
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 32,
          alignItems: 'center',
          boxShadow: '0 8px 30px rgba(11,60,115,0.15)'
        }} className="grid-responsive">
          {/* Left banner */}
          <div>
            <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' }}>
              Ready to improve city governance?
            </h2>
            <p style={{ fontSize: 14, color: '#bfdbfe', marginBottom: 32, lineHeight: 1.6, maxWidth: 500, fontWeight: 500 }}>
              Join thousands of citizens and officials making Delhi a smarter, more responsive city.
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <Link href="/complaints/create" style={{
                backgroundColor: '#ffffff',
                color: '#0b3c73',
                fontWeight: 700,
                fontSize: 13,
                padding: '12px 24px',
                borderRadius: 6,
                textDecoration: 'none',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>Report an Issue Now</Link>
              <Link href="/cm/regional" style={{
                border: '1.5px solid #ffffff',
                backgroundColor: 'transparent',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 13,
                padding: '12px 24px',
                borderRadius: 6,
                textDecoration: 'none'
              }}>Explore District Data</Link>
            </div>
          </div>

          {/* Right badge floating */}
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 12,
            padding: '24px 32px',
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            justifySelf: 'center',
            minWidth: 200
          }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: '#ffffff', lineHeight: 1 }}>150k+</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#93c5fd', marginTop: 8, letterSpacing: '0.05em' }}>
              Resolved Grievances This Month
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '60px 48px 32px'
      }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr 0.8fr 1.2fr',
          gap: 48,
          marginBottom: 48
        }} className="grid-responsive">
          {/* Logo column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: '#0b3c73', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={14} color="white" />
              </div>
              <span style={{ fontWeight: 800, fontSize: 14, color: '#0b3c73' }}>Grievance Intelligence</span>
            </div>
            <p style={{ fontSize: 11, color: '#718096', lineHeight: 1.6, margin: 0 }}>
              Empowering the government of NCT of Delhi through technology, transparency, and accountability.
            </p>
          </div>

          {/* Resources */}
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#1a202c', marginBottom: 16 }}>Resources</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11, fontWeight: 600 }}>
              <Link href="/citizen" style={{ color: '#4a5568', textDecoration: 'none' }}>User Manual (Citizen)</Link>
              <Link href="/officer" style={{ color: '#4a5568', textDecoration: 'none' }}>Officer Guidelines</Link>
              <Link href="/cm/regional" style={{ color: '#4a5568', textDecoration: 'none' }}>Department Scorecards</Link>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Knowledge Base</a>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#1a202c', marginBottom: 16 }}>Legal</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11, fontWeight: 600 }}>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Privacy Policy</a>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Terms of Service</a>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Data Security</a>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Accessibility</a>
            </div>
          </div>

          {/* Stay informed */}
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#1a202c', marginBottom: 16 }}>Stay Informed</h4>
            <p style={{ fontSize: 11, color: '#718096', marginBottom: 12, lineHeight: 1.5, margin: '0 0 12px 0' }}>
              Subscribe to monthly governance performance reports.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="email"
                placeholder="Email address"
                style={{
                  flex: 1,
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e0',
                  borderRadius: 6,
                  padding: '8px 12px',
                  fontSize: 12,
                  outline: 'none'
                }}
              />
              <button style={{
                backgroundColor: '#0b3c73',
                color: '#ffffff',
                border: 'none',
                borderRadius: 6,
                padding: '8px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Send size={12} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom footer */}
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          borderTop: '1px solid #edf2f7',
          paddingTop: 24,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 10,
          fontWeight: 600,
          color: '#718096',
          flexWrap: 'wrap',
          gap: 12
        }}>
          <span>© {new Date().getFullYear()} Government of NCT of Delhi. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 16 }}>
            <a href="#" style={{ color: '#718096', textDecoration: 'none' }}>Contact Director</a>
            <span>•</span>
            <a href="#" style={{ color: '#718096', textDecoration: 'none' }}>Sitemap</a>
          </div>
        </div>
      </footer>

      <style>{`
        @media (max-width: 992px) {
          .grid-responsive {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
        }
      `}</style>
    </div>
  );
}
