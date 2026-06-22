'use client';
import ManagerDashboardLayout from '@/components/ManagerDashboardLayout';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge, LoadingSpinner } from '@/components/ui';
import { ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function ReassignPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ assignedOfficerId: '', remarks: '' });
  const [success, setSuccess] = useState(false);

  const { data: complaint } = useQuery({
    queryKey: ['complaint-detail', id],
    queryFn: () => api.get(`/complaints/${id}`).then(r => r.data.data.complaint),
  });
  const { data: officersData } = useQuery({
    queryKey: ['officers'],
    queryFn: () => api.get('/users?role=officer').then(r => r.data.data.users),
  });

  const reassignMutation = useMutation({
    mutationFn: () => api.put(`/complaints/${id}`, { assignedOfficerId: form.assignedOfficerId, remarks: form.remarks }),
    onSuccess: () => {
      toast.success('Complaint reassigned successfully');
      queryClient.invalidateQueries({ queryKey: ['manager-complaints'] });
      setSuccess(true);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Reassignment failed'),
  });

  if (success) return (
    <ManagerDashboardLayout>
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>Complaint Reassigned!</h2>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
          <Link href="/manager" className="btn btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    </ManagerDashboardLayout>
  );

  return (
    <ManagerDashboardLayout>
      <Link href="/manager" className="btn btn-secondary btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={13} /> Back
      </Link>
      <div style={{ maxWidth: 560 }}>
        <div className="page-header">
          <h1 className="page-title">Reassign Complaint</h1>
          {complaint && <p className="page-subtitle">{complaint.ticketNumber} — {complaint.title}</p>}
        </div>

        {complaint && (
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <Badge value={complaint.priority} type="priority" />
              <Badge value={complaint.status} type="status" />
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              Currently assigned to: <strong>{complaint.assignedOfficerId?.fullName || 'Unassigned'}</strong>
            </div>
          </div>
        )}

        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Assign to Officer *</label>
              <select className="select-field" value={form.assignedOfficerId} onChange={e => setForm(p => ({ ...p, assignedOfficerId: e.target.value }))}>
                <option value="">Select an officer</option>
                {(officersData || []).map((o: any) => (
                  <option key={o._id} value={o._id}>{o.fullName} — {o.departmentId?.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Remarks</label>
              <textarea className="input-field" rows={3} placeholder="Reason for reassignment..." value={form.remarks}
                onChange={e => setForm(p => ({ ...p, remarks: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <button className="btn btn-primary" onClick={() => reassignMutation.mutate()}
              disabled={!form.assignedOfficerId || reassignMutation.isPending}>
              <RefreshCw size={13} /> {reassignMutation.isPending ? 'Reassigning...' : 'Confirm Reassignment'}
            </button>
          </div>
        </div>
      </div>
    </ManagerDashboardLayout>
  );
}
