'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Clock, CheckCircle, Building2, User, FileText, Shield } from 'lucide-react';
import api from '@/lib/api';
import { Badge } from '@/components/ui';
import { formatDateTime, timeAgo } from '@/lib/utils';

export default function TrackPage() {
  const [form, setForm] = useState({ ticketNumber: '', phone: '' });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ticketNumber) { setError('Please enter your ticket number'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const { data } = await api.get(`/complaints/track?ticketNumber=${form.ticketNumber}&phone=${form.phone}`);
      setResult(data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'No complaint found with this ticket number');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f8fc', padding: '0 0 60px' }}>
      {/* Nav */}
      <nav style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 32px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        position: 'sticky', top: 0, zIndex: 90,
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <Shield size={20} color="#0b3c73" />
          <span style={{ fontWeight: 800, color: '#0b3c73' }}>CM Grievance Dashboard</span>
        </Link>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link href="/complaints/create" className="btn btn-secondary btn-sm">Submit Complaint</Link>
          <Link href="/login" className="btn btn-primary btn-sm">Login</Link>
        </div>
      </nav>

      <div style={{ maxWidth: 720, margin: '48px auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: '#0b3c73' }}>Track Your Complaint</h1>
          <p style={{ color: '#4a5568', fontSize: 14 }}>Enter your ticket number to see real-time status updates</p>
        </div>

        <div className="card" style={{ padding: 28, marginBottom: 24 }}>
          {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
          <form onSubmit={handleTrack}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Ticket Number *</label>
                <input className="input-field" placeholder="CM-2026-XXXXXX" value={form.ticketNumber}
                  onChange={e => setForm(p => ({ ...p, ticketNumber: e.target.value.toUpperCase() }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Phone Number (optional)</label>
                <input className="input-field" placeholder="9XXXXXXXXX" value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
              </div>
            </div>
            <button id="track-btn" type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              <Search size={15} /> {loading ? 'Searching...' : 'Track Complaint'}
            </button>
          </form>
        </div>

        {result && (
          <div className="animate-fade-in">
            {/* Status Card */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 4 }}>Ticket Number</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-primary-light)', letterSpacing: 1 }}>{result.complaint.ticketNumber}</div>
                </div>
                <Badge value={result.complaint.status} type="status" />
              </div>
              <h2 style={{ fontWeight: 700, fontSize: 17, marginBottom: 12 }}>{result.complaint.title}</h2>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{result.complaint.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                {[
                  { icon: <Building2 size={13} />, label: 'Department', value: result.complaint.departmentId?.name || 'N/A' },
                  { icon: <FileText size={13} />, label: 'Category', value: result.complaint.categoryId?.categoryName || 'N/A' },
                  { icon: <User size={13} />, label: 'Assigned To', value: result.complaint.assignedOfficerId?.fullName || 'Unassigned' },
                  { icon: <Clock size={13} />, label: 'Submitted', value: timeAgo(result.complaint.createdAt) },
                ].map(info => (
                  <div key={info.label} style={{ background: '#f7fafc', borderRadius: 8, padding: '10px 12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#718096', fontSize: 11, marginBottom: 4 }}>
                      {info.icon} {info.label}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1a202c' }}>{info.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline */}
            {result.history?.length > 0 && (
              <div className="card">
                <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Complaint Timeline</h3>
                <div className="timeline">
                  {result.history.map((h: any, i: number) => (
                    <div key={i} className="timeline-item">
                      <div style={{ marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-text-primary)' }}>{h.actionType.replace(/_/g, ' ')}</span>
                        {h.newStatus && <Badge value={h.newStatus} type="status" />}
                      </div>
                      {h.remarks && <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{h.remarks}</div>}
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                        {h.actorId?.fullName} — {formatDateTime(h.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
