'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Upload, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function EvidenceUploadPage() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState({
    beforeImages: '', afterImages: '', notes: '', gpsLatitude: '', gpsLongitude: '',
  });
  const [success, setSuccess] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: () => api.post('/evidence', {
      complaintId: id,
      beforeImages: form.beforeImages ? form.beforeImages.split('\n').filter(Boolean) : [],
      afterImages: form.afterImages ? form.afterImages.split('\n').filter(Boolean) : [],
      gpsLatitude: form.gpsLatitude ? parseFloat(form.gpsLatitude) : undefined,
      gpsLongitude: form.gpsLongitude ? parseFloat(form.gpsLongitude) : undefined,
      notes: form.notes,
    }),
    onSuccess: () => {
      setSuccess(true);
      toast.success('Evidence uploaded successfully!');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Upload failed'),
  });

  if (success) return (
    <DashboardLayout>
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>Evidence Uploaded!</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24 }}>The before/after evidence has been recorded successfully.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link href={`/officer/complaints/${id}`} className="btn btn-primary">Back to Complaint</Link>
          <Link href="/officer" className="btn btn-secondary">Dashboard</Link>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <Link href={`/officer/complaints/${id}`} className="btn btn-secondary btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={13} /> Back to Complaint
      </Link>
      <div style={{ maxWidth: 600 }}>
        <div className="page-header">
          <h1 className="page-title">Upload Evidence</h1>
          <p className="page-subtitle">Upload before and after photos as proof of work completion</p>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Before Images (URLs, one per line)</label>
              <textarea className="input-field" rows={3} placeholder="https://example.com/before1.jpg" value={form.beforeImages}
                onChange={e => setForm(p => ({ ...p, beforeImages: e.target.value }))} style={{ resize: 'vertical' }} />
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>Paste image URLs, one per line</div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>After Images (URLs, one per line)</label>
              <textarea className="input-field" rows={3} placeholder="https://example.com/after1.jpg" value={form.afterImages}
                onChange={e => setForm(p => ({ ...p, afterImages: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>GPS Latitude</label>
                <input className="input-field" placeholder="28.6139" value={form.gpsLatitude}
                  onChange={e => setForm(p => ({ ...p, gpsLatitude: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>GPS Longitude</label>
                <input className="input-field" placeholder="77.2090" value={form.gpsLongitude}
                  onChange={e => setForm(p => ({ ...p, gpsLongitude: e.target.value }))} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Notes</label>
              <textarea className="input-field" rows={3} placeholder="Describe the work completed..." value={form.notes}
                onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <button className="btn btn-primary" onClick={() => uploadMutation.mutate()} disabled={uploadMutation.isPending}>
              <Upload size={14} /> {uploadMutation.isPending ? 'Uploading...' : 'Upload Evidence'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
