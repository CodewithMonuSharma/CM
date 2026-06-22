'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { Building2, Plus, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function DepartmentManagement() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', contactEmail: '', contactPhone: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['all-departments'],
    queryFn: () => api.get('/departments').then(r => r.data.data.departments),
  });

  const createMutation = useMutation({
    mutationFn: () => api.post('/departments', form),
    onSuccess: () => { toast.success('Department created!'); queryClient.invalidateQueries({ queryKey: ['all-departments'] }); setShowModal(false); setForm({ name: '', description: '', contactEmail: '', contactPhone: '' }); },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Failed'),
  });
  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: any) => api.put(`/departments/${id}`, { isActive }),
    onSuccess: () => { toast.success('Department updated'); queryClient.invalidateQueries({ queryKey: ['all-departments'] }); },
  });

  return (
    <DashboardLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title"><Building2 size={20} style={{ display: 'inline', marginRight: 8 }} />Department Management</h1>
          <p className="page-subtitle">Manage government departments and their configurations</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}><Plus size={13} /> Create Department</button>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 480, padding: 28 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Create Department</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Department Name *', key: 'name', placeholder: 'e.g., Jal Board' },
                { label: 'Description', key: 'description', placeholder: 'Brief description' },
                { label: 'Contact Email', key: 'contactEmail', placeholder: 'dept@delhi.gov.in' },
                { label: 'Contact Phone', key: 'contactPhone', placeholder: '011-XXXXXXXX' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 5 }}>{f.label}</label>
                  <input className="input-field" placeholder={f.placeholder} value={(form as any)[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => createMutation.mutate()} disabled={!form.name || createMutation.isPending}>Create</button>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? <LoadingSpinner /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {(data || []).map((d: any) => (
            <div key={d._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={18} color="#3b82f6" />
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => toggleMutation.mutate({ id: d._id, isActive: !d.isActive })}>
                  {d.isActive ? <><XCircle size={12} /> Deactivate</> : <><CheckCircle size={12} /> Activate</>}
                </button>
              </div>
              <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{d.name}</h3>
              {d.description && <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 8 }}>{d.description}</p>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: 'var(--color-text-muted)' }}>
                {d.contactEmail && <span>📧 {d.contactEmail}</span>}
                {d.contactPhone && <span>📞 {d.contactPhone}</span>}
              </div>
              <div style={{ marginTop: 10 }}>
                <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 999, background: d.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', color: d.isActive ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                  {d.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
