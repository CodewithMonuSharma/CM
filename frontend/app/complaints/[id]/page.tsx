'use client';
import DashboardLayout from '@/components/DashboardLayout';
import CMDashboardLayout from '@/components/CMDashboardLayout';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner } from '@/components/ui';
import { ArrowLeft, CheckCircle, RotateCcw, Clock, User, MapPin, Building2, Camera, Navigation } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useAuthStore } from '@/lib/store';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState('');

  const isCmOffice = user?.role === 'cm_office';
  const LayoutWrapper = isCmOffice ? CMDashboardLayout : DashboardLayout;

  const { data, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => api.get(`/complaints/${id}`).then(r => r.data.data),
  });

  const verifyMutation = useMutation({
    mutationFn: (isVerified: boolean) => api.post(`/complaints/${id}/verify`, { isVerified, feedback }),
    onSuccess: (_, isVerified) => {
      toast.success(isVerified ? 'Complaint closed! Thank you for verifying.' : 'Complaint reopened for reinvestigation.');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['citizen-complaints'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Action failed'),
  });

  if (isLoading) return <LayoutWrapper><LoadingSpinner /></LayoutWrapper>;

  const { complaint, history } = data || {};
  if (!complaint) return <LayoutWrapper><div style={{ textAlign: 'center', padding: 40, color: isCmOffice ? '#718096' : 'var(--color-text-muted)' }}>Complaint not found</div></LayoutWrapper>;

  const isCitizen = user?.role === 'citizen';
  const isOwner = isCitizen && complaint.citizenId?._id === user?._id;
  const canVerify = isOwner && complaint.status === 'resolved';

  const cardStyle = isCmOffice ? {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
    color: '#2d3748'
  } : undefined;

  return (
    <LayoutWrapper>
      {/* Back button */}
      <Link
        href={isCitizen ? '/citizen' : isCmOffice ? '/cm/grievance-list' : `/${user?.role}`}
        className={isCmOffice ? '' : 'btn btn-secondary btn-sm'}
        style={isCmOffice ? {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 16px',
          border: '1px solid #cbd5e0',
          backgroundColor: '#ffffff',
          color: '#4a5568',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 700,
          textDecoration: 'none',
          marginBottom: 20,
          cursor: 'pointer'
        } : { marginBottom: 20 }}
      >
        <ArrowLeft size={13} /> Back to Register
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <Badge value={complaint.priority} type="priority" />
            <Badge value={complaint.status} type="status" />
            <span style={{ fontFamily: 'monospace', fontSize: 11, color: isCmOffice ? '#1a73e8' : 'var(--color-primary-light)', fontWeight: 600 }}>{complaint.ticketNumber}</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: isCmOffice ? '#1a202c' : 'var(--color-text-primary)' }}>{complaint.title}</h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }} className="grid-responsive">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Details Card */}
          <div className={isCmOffice ? '' : 'card'} style={cardStyle}>
            <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: 14, color: isCmOffice ? '#1a202c' : 'inherit' }}>Complaint Details</h3>
            <p style={{ fontSize: 13, color: isCmOffice ? '#4a5568' : 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: 20 }}>{complaint.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} className="grid-responsive">
              {[
                { icon: <Building2 size={13} />, label: 'Department', value: complaint.departmentId?.name },
                { icon: <User size={13} />, label: 'Category', value: complaint.categoryId?.categoryName },
                { icon: <MapPin size={13} />, label: 'Location', value: complaint.locationAddress || 'Not specified' },
                { icon: <Clock size={13} />, label: 'Filed On', value: formatDateTime(complaint.createdAt) },
                { icon: <User size={13} />, label: 'Assigned Officer', value: complaint.assignedOfficerId?.fullName || 'Unassigned' },
              ].map(info => (
                <div
                  key={info.label}
                  style={{
                    background: isCmOffice ? '#f8fafc' : 'var(--color-bg-secondary)',
                    border: isCmOffice ? '1px solid #edf2f7' : 'none',
                    borderRadius: 8,
                    padding: '10px 14px'
                  }}
                >
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', color: isCmOffice ? '#718096' : 'var(--color-text-muted)', fontSize: 11, marginBottom: 4, fontWeight: 600 }}>{info.icon} {info.label}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: isCmOffice ? '#2d3748' : 'inherit' }}>{info.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Citizen Verification */}
          {canVerify && (
            <div className="card" style={{ borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.03)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: 4, fontSize: 14 }}>✅ Verify Resolution</h3>
              <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 14 }}>
                The officer has marked this complaint as resolved. Please verify if the issue has been genuinely fixed.
              </p>
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Feedback (optional)</label>
                <textarea className="input-field" rows={2} placeholder="Share your feedback about the resolution..." value={feedback}
                  onChange={e => setFeedback(e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-success" onClick={() => verifyMutation.mutate(true)} disabled={verifyMutation.isPending}>
                  <CheckCircle size={13} /> Issue is Resolved
                </button>
                <button className="btn btn-danger" onClick={() => verifyMutation.mutate(false)} disabled={verifyMutation.isPending}>
                  <RotateCcw size={13} /> Issue Not Resolved — Reopen
                </button>
              </div>
            </div>
          )}

          {/* Timeline Card */}
          <div className={isCmOffice ? '' : 'card'} style={cardStyle}>
            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14, color: isCmOffice ? '#1a202c' : 'inherit' }}>Complaint Timeline</h3>
            <div className="timeline">
              {(history || []).map((h: any, i: number) => (
                <div key={i} className="timeline-item">
                  <div style={{ display: 'flex', gap: 8, marginBottom: 4, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: isCmOffice ? '#2d3748' : 'inherit' }}>{h.actionType.replace(/_/g, ' ')}</span>
                    {h.newStatus && <Badge value={h.newStatus} type="status" />}
                  </div>
                  {h.remarks && <div style={{ fontSize: 12, color: isCmOffice ? '#4a5568' : 'var(--color-text-secondary)' }}>{h.remarks}</div>}
                  <div style={{ fontSize: 11, color: '#718096', marginTop: 3, fontWeight: 500 }}>
                    {h.actorId?.fullName} — {formatDateTime(h.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {complaint.images?.length > 0 && (
            <div className={isCmOffice ? '' : 'card'} style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Camera size={14} color={isCmOffice ? '#1a202c' : 'var(--color-text-primary)'} />
                <h3 style={{ fontWeight: 700, fontSize: 14, color: isCmOffice ? '#1a202c' : 'inherit', margin: 0 }}>Photo Evidence</h3>
                <span style={{ fontSize: 10, color: '#718096', fontWeight: 600 }}>{complaint.images.length} photo(s)</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                {complaint.images.map((img: string, i: number) => (
                  <a key={i} href={img} target="_blank" rel="noopener noreferrer"
                    style={{ display: 'block', borderRadius: 8, overflow: 'hidden', border: isCmOffice ? '1px solid #cbd5e0' : '1px solid var(--color-border)', aspectRatio: '1', cursor: 'zoom-in' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Photo ${i + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </a>
                ))}
              </div>
              {complaint.latitude && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, padding: '6px 10px', backgroundColor: '#ecfdf5', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#065f46' }}>
                  <Navigation size={11} />
                  GPS: {Number(complaint.latitude).toFixed(5)}, {Number(complaint.longitude).toFixed(5)}
                </div>
              )}
            </div>
          )}

          {(complaint.district || complaint.latitude) && (
            <div className={isCmOffice ? '' : 'card'} style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <MapPin size={14} color={isCmOffice ? '#1a202c' : 'var(--color-text-primary)'} />
                <h3 style={{ fontWeight: 700, fontSize: 14, color: isCmOffice ? '#1a202c' : 'inherit', margin: 0 }}>Location</h3>
              </div>
              {complaint.district && (
                <div style={{ fontSize: 13, fontWeight: 500, color: isCmOffice ? '#4a5568' : 'inherit', marginBottom: 4 }}>
                  <span style={{ color: '#718096', fontWeight: 600 }}>District: </span>
                  {complaint.district}
                </div>
              )}
              {complaint.locationAddress && (
                <div style={{ fontSize: 12, color: '#718096', marginBottom: 8, fontWeight: 500 }}>
                  {complaint.locationAddress}
                </div>
              )}
              {complaint.latitude && complaint.longitude && (
                <div>
                  <div style={{ fontSize: 11, color: '#718096', fontWeight: 600, marginBottom: 6 }}>GPS Coordinates</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: 6 }}>
                      📍 {Number(complaint.latitude).toFixed(6)}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: 6 }}>
                      📍 {Number(complaint.longitude).toFixed(6)}
                    </span>
                  </div>
                  <a
                    href={`https://maps.google.com/?q=${complaint.latitude},${complaint.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10, fontSize: 11, fontWeight: 700, color: '#1a73e8', textDecoration: 'none' }}
                  >
                    <Navigation size={11} /> View on Google Maps
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {isCmOffice && (
        <style>{`
          .timeline::before {
            background-color: #cbd5e0 !important;
          }
          .timeline-item::before {
            border-color: #f5f8fc !important;
          }
          @media (max-width: 992px) {
            .grid-responsive {
              grid-template-columns: 1fr !important;
              gap: 16px !important;
            }
          }
        `}</style>
      )}
    </LayoutWrapper>
  );
}
