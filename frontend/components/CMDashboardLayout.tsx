'use client';
import { useAuthStore } from '@/lib/store';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard, Map, AlertTriangle, ClipboardList,
  MapPin, Settings, HelpCircle, Bell, User, Menu, X, LogOut, Brain
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function CMDashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) return null;

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await api.post('/auth/logout', { refreshToken });
    } catch {}
    logout();
    router.push('/login');
    toast.success('Logged out successfully');
  };

  const navItems = [
    { label: 'Overview', href: '/cm', icon: LayoutDashboard },
    { label: '🤖 AI Prioritization', href: '/cm/ai-prioritization', icon: Brain, highlight: true },
    { label: 'Regional Performance', href: '/cm/regional', icon: Map },
    { label: 'Critical Bottlenecks', href: '/cm/alerts', icon: AlertTriangle },
    { label: 'Grievance List', href: '/cm/grievance-list', icon: ClipboardList },
    { label: 'GIS Mapping', href: '/cm/gis', icon: MapPin },
  ];

  const roles = [
    { label: 'Citizen', href: '/citizen' },
    { label: 'Officer', href: '/officer' },
    { label: 'Manager', href: '/manager' },
    { label: 'CM', href: '/cm' },
  ];

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f5f8fc',
      color: '#202124',
      fontFamily: "'Inter', -apple-system, sans-serif"
    }}>
      {/* Overlay for mobile drawer */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 99,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside style={{
        width: 250,
        backgroundColor: '#eef3f8',
        borderRight: '1px solid #dce4ec',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 100,
        transition: 'transform 0.3s ease-in-out',
      }} className={`cm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid #dce4ec' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1a202c', margin: 0 }}>Executive Portal</h2>
          <span style={{ fontSize: 11, fontWeight: 500, color: '#718096' }}>CM Dashboard</span>
        </div>

        {/* Menu Items */}
        <nav style={{ flex: 1, padding: '20px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isHighlight = (item as any).highlight;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 16px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: isActive ? '#1a73e8' : isHighlight ? '#7c3aed' : '#4a5568',
                  backgroundColor: isActive ? '#d2e3fc' : isHighlight && !isActive ? 'rgba(124,58,237,0.08)' : 'transparent',
                  border: isHighlight && !isActive ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent',
                  transition: 'background-color 0.2s, color 0.2s',
                  position: 'relative',
                }}
                className="cm-nav-item"
              >
                <Icon size={16} color={isActive ? '#1a73e8' : isHighlight ? '#7c3aed' : '#718096'} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {isHighlight && !isActive && (
                  <span style={{
                    width: 7, height: 7,
                    borderRadius: '50%',
                    background: '#ef4444',
                    boxShadow: '0 0 0 2px rgba(239,68,68,0.3)',
                    animation: 'pulse-dot 2s infinite',
                  }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Menu Items */}
        <div style={{ padding: '10px 10px', borderTop: '1px solid #dce4ec', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Link
            href="/cm"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
              color: '#4a5568',
            }}
          >
            <Settings size={16} color="#718096" />
            <span>Settings</span>
          </Link>
          <Link
            href="/cm"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
              color: '#4a5568',
            }}
          >
            <HelpCircle size={16} color="#718096" />
            <span>Support</span>
          </Link>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              color: '#dc2626',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left'
            }}
          >
            <LogOut size={16} color="#dc2626" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, marginLeft: 250, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* HEADER BAR */}
        <header style={{
          height: 60,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          position: 'sticky',
          top: 0,
          zIndex: 90,
        }}>
          {/* Left Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => setSidebarOpen(true)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                color: '#4a5568',
                cursor: 'pointer',
                padding: 4,
              }}
              className="cm-mobile-menu-btn"
            >
              <Menu size={20} />
            </button>
            <h1 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#0b3c73',
              margin: 0,
              letterSpacing: '-0.01em',
            }}>Grievance Intelligence</h1>
          </div>

          {/* Right Navigation & Icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {/* Horizontal Nav Roles */}
            <nav style={{ display: 'flex', gap: 20 }}>
              {roles.map((r) => {
                const isCm = r.label === 'CM';
                return (
                  <Link
                    key={r.label}
                    href={r.href}
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: isCm ? '#0b3c73' : '#718096',
                      textDecoration: 'none',
                      padding: '20px 0 17px',
                      borderBottom: isCm ? '3px solid #1a73e8' : '3px solid transparent',
                      transition: 'border-bottom-color 0.2s, color 0.2s',
                    }}
                  >
                    {r.label}
                  </Link>
                );
              })}
            </nav>

            {/* Notification Bell */}
            <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <div style={{
                position: 'absolute',
                top: -3,
                right: -3,
                width: 7,
                height: 7,
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                border: '1.5px solid #ffffff',
              }} />
              <Bell size={20} color="#4a5568" />
            </div>

            {/* Profile Avatar */}
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: '2px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#edf2f7',
              cursor: 'pointer'
            }}>
              <User size={16} color="#4a5568" />
            </div>
          </div>
        </header>

        {/* CONTAINER FOR CONTENT */}
        <main style={{ padding: '24px 32px 64px', flex: 1, minWidth: 0 }}>
          {children}
        </main>
      </div>

      <style>{`
        /* Responsive Sidebar Override */
        @media (max-width: 992px) {
          .cm-sidebar {
            transform: translateX(-100%);
          }
          .cm-sidebar.open {
            transform: translateX(0);
          }
          .cm-mobile-menu-btn {
            display: block !important;
          }
          header {
            padding: 0 16px !important;
          }
          main {
            padding: 16px !important;
          }
          div[style*="marginLeft: 250"] {
            margin-left: 0 !important;
          }
        }
        @keyframes pulse-dot {
          0%, 100% { box-shadow: 0 0 0 2px rgba(239,68,68,0.3); }
          50% { box-shadow: 0 0 0 5px rgba(239,68,68,0); }
        }
      `}</style>
    </div>
  );
}
