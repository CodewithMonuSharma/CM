'use client';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Shield, Bell, User, MessageCircle, LogOut } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function CitizenDashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();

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

  const roles = [
    { label: 'Citizen', href: '/citizen' },
    { label: 'Officer', href: '/officer' },
    { label: 'Manager', href: '/manager' },
    { label: 'CM', href: '/cm' },
  ];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: '#f5f8fc',
      color: '#202124',
      fontFamily: "'Inter', -apple-system, sans-serif"
    }}>
      {/* TOP HEADER NAVIGATION BAR */}
      <header style={{
        height: 64,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 48px',
        position: 'sticky',
        top: 0,
        zIndex: 90,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        {/* Left Title Logo */}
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
          <h1 style={{
            fontSize: 16,
            fontWeight: 800,
            color: '#0b3c73',
            margin: 0,
            letterSpacing: '-0.02em',
          }}>Grievance Intelligence</h1>
        </div>

        {/* Right Navigation Roles & User Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {/* Tabs */}
          <nav style={{ display: 'flex', gap: 20 }}>
            {roles.map((r) => {
              const isCitizen = r.label === 'Citizen';
              return (
                <Link
                  key={r.label}
                  href={r.href}
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: isCitizen ? '#0b3c73' : '#718096',
                    textDecoration: 'none',
                    padding: '22px 0 19px',
                    borderBottom: isCitizen ? '3px solid #1a73e8' : '3px solid transparent',
                    transition: 'border-bottom-color 0.2s, color 0.2s',
                  }}
                >
                  {r.label}
                </Link>
              );
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: 4,
            }}
            title="Sign Out"
          >
            <LogOut size={16} color="#718096" />
          </button>

          {/* Bell Icon */}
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

          {/* Avatar Icon */}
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

      {/* CONTAINER CONTENT */}
      <main style={{
        maxWidth: 1200,
        width: '100%',
        margin: '0 auto',
        padding: '36px 48px 80px',
        flex: 1
      }}>
        {children}
      </main>

      {/* FOOTER */}
      <footer style={{
        backgroundColor: '#ffffff',
        borderTop: '1px solid #edf2f7',
        padding: '48px 48px 32px'
      }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1.5fr 1fr 1fr',
          gap: 48,
          marginBottom: 32
        }} className="grid-responsive">
          {/* Logo column */}
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0b3c73', margin: '0 0 12px 0' }}>Grievance Intelligence</h4>
            <p style={{ fontSize: 11, color: '#718096', lineHeight: 1.6, margin: 0, maxWidth: 320 }}>
              The CM Dashboard is a technology-driven initiative ensuring government accountability and prompt service delivery for all citizens.
            </p>
          </div>

          {/* Resources */}
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#1a202c', marginBottom: 16 }}>RESOURCES</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11, fontWeight: 600 }}>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Legal Framework</a>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Department List</a>
              <a href="#" style={{ color: '#4a5568', textDecoration: 'none' }}>Escalation Matrix</a>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#1a202c', marginBottom: 16 }}>CONTACT</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11, fontWeight: 600, color: '#4a5568' }}>
              <span>cmo-grievance@state.gov</span>
              <span>1800-445-556</span>
            </div>
          </div>
        </div>

        {/* Bottom footer bar */}
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          borderTop: '1px solid #edf2f7',
          paddingTop: 20,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 10,
          fontWeight: 600,
          color: '#718096',
          flexWrap: 'wrap',
          gap: 12
        }}>
          <span>© 2024 Chief Minister Office Dashboard. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 16 }}>
            <a href="#" style={{ color: '#718096', textDecoration: 'none' }}>Privacy Policy</a>
            <span>•</span>
            <a href="#" style={{ color: '#718096', textDecoration: 'none' }}>Terms</a>
          </div>
        </div>
      </footer>

      {/* FLOATING ACTION CHATBOT CHAT BUBBLE */}
      <button
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 52,
          height: 52,
          borderRadius: '50%',
          backgroundColor: '#0b3c73',
          border: 'none',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(11, 60, 115, 0.3)',
          zIndex: 999,
          transition: 'transform 0.2s'
        }}
        onClick={() => toast('Opening Support Chat Assistant...')}
        className="citizen-fab"
      >
        <MessageCircle size={20} />
      </button>

      <style>{`
        .citizen-fab:hover {
          transform: scale(1.05);
        }
        @media (max-width: 992px) {
          .grid-responsive {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          header {
            padding: 0 16px !important;
          }
          main {
            padding: 24px 16px !important;
          }
          footer {
            padding: 24px 16px !important;
          }
        }
      `}</style>
    </div>
  );
}
