'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { LoadingSpinner } from '@/components/ui';
import { Users, Plus, Edit2, UserX, UserCheck } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useState } from 'react';
import toast from 'react-hot-toast';

const roleColors: Record<string, string> = {
  citizen: '#10b981', officer: '#3b82f6', manager: '#8b5cf6', cm_office: '#f59e0b', super_admin: '#ef4444',
};

export default function UserManagement() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({ fullName: '', email: '', phone: '', password: 'Officer@1234', role: 'officer', departmentId: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', filter],
    queryFn: () => api.get(`/users${filter ? `?role=${filter}` : ''}`).then(r => r.data.data),
  });
  const { data: depts } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then(r => r.data.data.departments),
  });

  const createMutation = useMutation({
    mutationFn: () => api.post('/users', newUser),
    onSuccess: () => { toast.success('User created!'); queryClient.invalidateQueries({ queryKey: ['admin-users'] }); setShowModal(false); },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Failed'),
  });
  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: any) => api.put(`/users/${id}`, { isActive }),
    onSuccess: () => { toast.success('User updated'); queryClient.invalidateQueries({ queryKey: ['admin-users'] }); },
  });

  const users = data?.users || [];

  return (
    <DashboardLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title"><Users size={20} style={{ display: 'inline', marginRight: 8 }} />User Management</h1>
          <p className="page-subtitle">Create, edit, and manage platform users</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={13} /> Create User
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['', 'citizen', 'officer', 'manager', 'cm_office', 'super_admin'].map(r => (
          <button key={r} className={`btn ${filter === r ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setFilter(r)}>
            {r || 'All'}
          </button>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 480, padding: 28 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Create New User</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Full Name', key: 'fullName', placeholder: 'Rajesh Kumar' },
                { label: 'Email', key: 'email', placeholder: 'user@delhi.gov.in' },
                { label: 'Phone', key: 'phone', placeholder: '9XXXXXXXXX' },
                { label: 'Password', key: 'password', placeholder: 'Minimum 8 characters' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 5 }}>{f.label}</label>
                  <input className="input-field" placeholder={f.placeholder} value={(newUser as any)[f.key]}
                    onChange={e => setNewUser(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 5 }}>Role</label>
                <select className="select-field" value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}>
                  {['citizen', 'officer', 'manager', 'cm_office', 'super_admin'].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              {['officer', 'manager'].includes(newUser.role) && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 5 }}>Department</label>
                  <select className="select-field" value={newUser.departmentId} onChange={e => setNewUser(p => ({ ...p, departmentId: e.target.value }))}>
                    <option value="">Select department</option>
                    {(depts || []).map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Create User'}
                </button>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? <LoadingSpinner /> : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Department</th><th>Joined</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {users.map((u: any) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                  <td style={{ fontSize: 12 }}>{u.email}</td>
                  <td style={{ fontSize: 12 }}>{u.phone}</td>
                  <td>
                    <span style={{ background: `${roleColors[u.role]}15`, color: roleColors[u.role], padding: '2px 8px', borderRadius: 999, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{u.departmentId?.name || '—'}</td>
                  <td style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDateTime(u.createdAt)}</td>
                  <td>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: u.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', color: u.isActive ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => toggleActive.mutate({ id: u._id, isActive: !u.isActive })}>
                      {u.isActive ? <UserX size={12} /> : <UserCheck size={12} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
