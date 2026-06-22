'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import {
  LayoutDashboard, FileText, AlertTriangle, BarChart3,
  Users, Building2, LogOut, Bell, Map,
  ClipboardList, Shield, ChevronRight, Activity, X
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const navConfig: Record<string, { label: string; href: string; icon: any }[]> = {
  citizen: [
    { label: 'Dashboard', href: '/citizen', icon: LayoutDashboard },
    { label: 'My Complaints', href: '/citizen/complaints', icon: FileText },
    { label: 'Submit Complaint', href: '/complaints/create', icon: ClipboardList },
  ],
  officer: [
    { label: 'Dashboard', href: '/officer', icon: LayoutDashboard },
    { label: 'Assigned Cases', href: '/officer/complaints', icon: FileText },
  ],
  manager: [
    { label: 'Dashboard', href: '/manager', icon: LayoutDashboard },
    { label: 'Complaints', href: '/manager/complaints', icon: FileText },
    { label: 'Escalations', href: '/manager/escalations', icon: AlertTriangle },
  ],
  cm_office: [
    { label: 'Executive Dashboard', href: '/cm', icon: LayoutDashboard },
    { label: 'Heatmap', href: '/cm/heatmap', icon: Map },
    { label: 'Critical Alerts', href: '/cm/alerts', icon: AlertTriangle },
    { label: 'Departments', href: '/cm/departments', icon: Building2 },
    { label: 'Reports', href: '/cm/reports', icon: BarChart3 },
  ],
  super_admin: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Departments', href: '/admin/departments', icon: Building2 },
    { label: 'All Complaints', href: '/admin/complaints', icon: FileText },
    { label: 'Analytics', href: '/admin/analytics', icon: Activity },
    { label: 'Audit Logs', href: '/admin/logs', icon: Shield },
  ],
};

const roleLabels: Record<string, string> = {
  citizen: 'Citizen Portal',
  officer: 'Officer Portal',
  manager: 'Manager Portal',
  cm_office: 'CM Office',
  super_admin: 'Super Admin',
};

const roleColors: Record<string, string> = {
  citizen: '#10b981',
  officer: '#3b82f6',
  manager: '#8b5cf6',
  cm_office: '#f59e0b',
  super_admin: '#ef4444',
};

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const navItems = navConfig[user.role] || [];
  const roleColor = roleColors[user.role] || '#3b82f6';

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await api.post('/auth/logout', { refreshToken });
    } catch {}
    logout();
    router.push('/login');
    toast.success('Logged out successfully');
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      <div
        className={`sidebar animate-slide-in${mobileOpen ? ' sidebar-mobile-open' : ''}`}
        style={{ zIndex: 50 }}
      >
        {/* Logo + Close */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #0b3c73, #1a73e8)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Shield size={18} color="white" />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#0b3c73', lineHeight: 1.2 }}>CM Grievance</div>
                <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>Intelligence Dashboard</div>
              </div>
            </div>
            {/* Mobile close button */}
            <button
              className="sidebar-close-btn"
              onClick={onClose}
              style={{
                background: 'none', border: 'none', color: 'var(--color-text-muted)',
                cursor: 'pointer', padding: 4, display: 'none', alignItems: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>
          {/* Role badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 10px', borderRadius: 8,
            background: `${roleColor}15`, border: `1px solid ${roleColor}30`,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: roleColor }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: roleColor }}>{roleLabels[user.role]}</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href ||
              (item.href !== '/cm' && item.href !== '/admin' && item.href !== '/citizen' &&
               item.href !== '/officer' && item.href !== '/manager' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={handleNavClick}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {isActive && <ChevronRight size={12} style={{ marginLeft: 'auto' }} />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, #0b3c73, #1a73e8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
          }}>
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.fullName}
              </div>
              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.email}
              </div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={handleLogout}>
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%) !important;
            transition: transform 0.3s ease !important;
            position: fixed !important;
          }
          .sidebar.sidebar-mobile-open {
            transform: translateX(0) !important;
          }
          .sidebar-close-btn {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
}
