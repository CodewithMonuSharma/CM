'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner } from '@/components/ui';
import { ArrowLeft, Upload, CheckCircle, Play, Clock, User, MapPin, Building2 } from 'lucide-react';
import Link from 'next/link';
import { formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function OfficerComplaintView() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => api.get(`/complaints/${id}`).then(r => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: (status: string) => api.put(`/complaints/${id}`, { status, remarks: notes }),
    onSuccess: (_, status) => {
      toast.success(`Complaint marked as ${status.replace('_', ' ')}`);
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['officer-complaints'] });
      setNotes('');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update'),
  });

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  const { complaint, history } = data || {};
  if (!complaint) return <DashboardLayout><div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>Complaint not found</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div style={{ marginBottom: 20 }}>
        <Link href="/officer" className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }}>
          <ArrowLeft size={13} /> Back to Dashboard
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <Badge value={complaint.priority} type="priority" />
              <Badge value={complaint.status} type="status" />
              <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#1a73e8', fontWeight: 700 }}>{complaint.ticketNumber}</span>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 800 }}>{complaint.title}</h1>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        {/* Main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Complaint Details</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: 16 }}>{complaint.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { icon: <Building2 size={13} />, label: 'Department', value: complaint.departmentId?.name },
                { icon: <User size={13} />, label: 'Category', value: complaint.categoryId?.categoryName },
                { icon: <MapPin size={13} />, label: 'Location', value: complaint.locationAddress || 'N/A' },
                { icon: <Clock size={13} />, label: 'Filed On', value: formatDateTime(complaint.createdAt) },
              ].map(info => (
                <div key={info.label} style={{ background: '#f7fafc', borderRadius: 8, padding: '10px 12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#718096', fontSize: 11, marginBottom: 4 }}>{info.icon} {info.label}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1a202c' }}>{info.value || 'N/A'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Update Complaint</h3>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Remarks / Notes</label>
              <textarea className="input-field" rows={3} placeholder="Add progress notes or remarks..." value={notes} onChange={e => setNotes(e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {complaint.status === 'assigned' && (
                <button className="btn btn-primary" onClick={() => updateStatus.mutate('in_progress')} disabled={updateStatus.isPending}>
                  <Play size={13} /> Start Work
                </button>
              )}
              {complaint.status === 'in_progress' && (
                <button className="btn btn-success" onClick={() => updateStatus.mutate('resolved')} disabled={updateStatus.isPending}>
                  <CheckCircle size={13} /> Mark Resolved
                </button>
              )}
              <Link href={`/officer/evidence/${id}`} className="btn btn-secondary">
                <Upload size={13} /> Upload Evidence
              </Link>
            </div>
          </div>

          {/* Timeline */}
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Activity Timeline</h3>
            <div className="timeline">
              {(history || []).map((h: any, i: number) => (
                <div key={i} className="timeline-item">
                  <div style={{ display: 'flex', gap: 8, marginBottom: 4, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{h.actionType.replace(/_/g, ' ')}</span>
                    {h.newStatus && <Badge value={h.newStatus} type="status" />}
                  </div>
                  {h.remarks && <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{h.remarks}</div>}
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 3 }}>
                    {h.actorId?.fullName} — {formatDateTime(h.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Citizen Info</h3>
            {complaint.citizenId ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Name', value: complaint.citizenId.fullName },
                  { label: 'Phone', value: complaint.citizenId.phone },
                  { label: 'Email', value: complaint.citizenId.email },
                ].map(info => (
                  <div key={info.label}>
                    <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 2 }}>{info.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{info.value}</div>
                  </div>
                ))}
              </div>
            ) : <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Anonymous submission</p>}
          </div>

          {complaint.images?.length > 0 && (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Complaint Photos</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {complaint.images.map((img: string, i: number) => (
                  <img key={i} src={img} alt={`Photo ${i + 1}`} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 8, border: '1px solid var(--color-border)' }} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
