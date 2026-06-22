'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Eye, EyeOff, Shield, Loader2, ArrowLeft, Mail, Lock, Phone,
  User as UserIcon, CheckCircle, HelpCircle, UserPlus
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.fullName || !form.phone || !form.email || !form.password) {
      setError('All fields are required');
      return;
    }
    if (!/^\d{10}$/.test(form.phone)) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (!agreed) {
      setError('You must agree to the Terms of Service and Privacy Policy');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', form);
      toast.success('Account created successfully! Please sign in.');
      router.push('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#f5f8fc',
      fontFamily: "'Inter', sans-serif",
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Delhi Skyline / India Gate background vector pattern */}
      <svg
        viewBox="0 0 1200 450"
        fill="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          width: '100%',
          height: 'auto',
          opacity: 0.12,
          pointerEvents: 'none',
          zIndex: 1
        }}
      >
        {/* India Gate Silhouette */}
        <path d="M 540 450 L 540 250 L 555 250 L 555 240 L 545 240 L 545 220 L 565 220 L 565 180 L 585 160 L 615 160 L 635 180 L 635 220 L 655 220 L 655 240 L 645 240 L 645 250 L 660 250 L 660 450 Z" fill="#4a5568" />
        <path d="M 570 450 L 570 300 C 570 280, 630 280, 630 300 L 630 450 Z" fill="#f5f8fc" />
        <rect x="585" y="225" width="30" height="2" fill="#4a5568" />
        <rect x="590" y="200" width="20" height="15" fill="#4a5568" />

        {/* Faded skyline buildings on left */}
        <rect x="50" y="280" width="60" height="170" rx="3" fill="#718096" />
        <rect x="130" y="230" width="50" height="220" rx="3" fill="#718096" />
        <rect x="200" y="310" width="70" height="140" rx="3" fill="#718096" />
        <rect x="290" y="190" width="80" height="260" rx="3" fill="#718096" />
        <rect x="390" y="260" width="60" height="190" rx="3" fill="#718096" />
        <rect x="470" y="320" width="50" height="130" rx="3" fill="#718096" />

        {/* Faded skyline buildings on right */}
        <rect x="680" y="300" width="60" height="150" rx="3" fill="#718096" />
        <rect x="760" y="210" width="70" height="240" rx="3" fill="#718096" />
        <rect x="850" y="250" width="50" height="200" rx="3" fill="#718096" />
        <rect x="920" y="170" width="90" height="280" rx="3" fill="#718096" />
        <rect x="1030" y="290" width="60" height="160" rx="3" fill="#718096" />
        <rect x="1110" y="240" width="50" height="210" rx="3" fill="#718096" />

        {/* Soft ground line */}
        <line x1="0" y1="449" x2="1200" y2="449" stroke="#4a5568" strokeWidth="2" />
      </svg>

      {/* HEADER NAVBAR */}
      <header style={{
        padding: '20px 48px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            backgroundColor: '#0b3c73',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Shield size={14} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 15, color: '#0b3c73', letterSpacing: '-0.02em' }}>Grievance Intelligence</span>
        </div>

        {/* Back link */}
        <Link href="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12,
          fontWeight: 700,
          color: '#4a5568',
          textDecoration: 'none',
          cursor: 'pointer'
        }}>
          <ArrowLeft size={14} />
          <span>Back to Portal</span>
        </Link>
      </header>

      {/* CENTERED CARD BOX */}
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        zIndex: 10
      }}>
        <div style={{
          width: '100%',
          maxWidth: 500,
          backgroundColor: '#ffffff',
          border: '1px solid #cbd5e0',
          borderRadius: 12,
          padding: '36px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.03)'
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#1a202c', margin: '0 0 4px 0' }}>Create Account</h2>
          <p style={{ fontSize: 12, color: '#718096', margin: '0 0 24px 0', lineHeight: 1.5 }}>
            Enter your details to register as a citizen.
          </p>

          {error && (
            <div style={{
              backgroundColor: '#fff5f5',
              border: '1px solid #feb2b2',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 12,
              fontWeight: 600,
              color: '#c53030',
              marginBottom: 16
            }}>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Full Name & Mobile Number (side by side) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {/* Full Name */}
              <div>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 800, color: '#4a5568', letterSpacing: '0.05em', marginBottom: 6 }}>
                  FULL NAME
                </label>
                <div style={{ position: 'relative' }}>
                  <UserIcon size={16} color="#a0aec0" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    id="fullName"
                    type="text"
                    placeholder="John Doe"
                    value={form.fullName}
                    onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))}
                    style={{
                      width: '100%',
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e0',
                      borderRadius: 6,
                      padding: '10px 12px 10px 38px',
                      fontSize: 13,
                      color: '#2d3748',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                    autoComplete="name"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 800, color: '#4a5568', letterSpacing: '0.05em', marginBottom: 6 }}>
                  MOBILE NUMBER
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} color="#a0aec0" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    id="phone"
                    type="tel"
                    placeholder="+91 00000 00000"
                    value={form.phone}
                    onChange={e => setForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                    style={{
                      width: '100%',
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e0',
                      borderRadius: 6,
                      padding: '10px 12px 10px 38px',
                      fontSize: 13,
                      color: '#2d3748',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                    autoComplete="tel"
                  />
                </div>
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 800, color: '#4a5568', letterSpacing: '0.05em', marginBottom: 6 }}>
                EMAIL ADDRESS
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#a0aec0" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="email"
                  type="email"
                  placeholder="john.doe@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  style={{
                    width: '100%',
                    backgroundColor: '#ffffff',
                    border: '1px solid #cbd5e0',
                    borderRadius: 6,
                    padding: '10px 12px 10px 38px',
                    fontSize: 13,
                    color: '#2d3748',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Create Password */}
            <div>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 800, color: '#4a5568', letterSpacing: '0.05em', marginBottom: 6 }}>
                CREATE PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#a0aec0" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  style={{
                    width: '100%',
                    backgroundColor: '#ffffff',
                    border: '1px solid #cbd5e0',
                    borderRadius: 6,
                    padding: '10px 38px 10px 38px',
                    fontSize: 13,
                    color: '#2d3748',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#a0aec0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Terms Checkbox */}
            <label style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              cursor: 'pointer',
              fontSize: 12,
              color: '#4a5568',
              fontWeight: 500,
              lineHeight: 1.5
            }}>
              <input
                id="terms"
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                style={{ marginTop: 2, accentColor: '#0b3c73', flexShrink: 0 }}
              />
              <span>
                I agree to the{' '}
                <a href="#" style={{ fontWeight: 700, color: '#1a73e8', textDecoration: 'none' }}>Terms of Service</a>
                {' '}and{' '}
                <a href="#" style={{ fontWeight: 700, color: '#1a73e8', textDecoration: 'none' }}>Privacy Policy</a>.
              </span>
            </label>

            {/* Submit Button */}
            <button
              id="register-btn"
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                backgroundColor: '#0b3c73',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 13,
                padding: '12px',
                borderRadius: 6,
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                marginTop: 4,
                boxShadow: '0 2px 4px rgba(11,60,115,0.15)',
                opacity: loading ? 0.85 : 1
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <UserPlus size={14} />
                </>
              )}
            </button>
          </form>

          {/* Login link */}
          <p style={{ fontSize: 12, color: '#4a5568', textAlign: 'center', margin: '20px 0 0 0' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ fontWeight: 800, color: '#0b3c73', textDecoration: 'none' }}>
              Login here
            </Link>
          </p>

          {/* Government tag */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 10,
            fontWeight: 700,
            color: '#718096',
            borderTop: '1px solid #edf2f7',
            paddingTop: 16,
            marginTop: 20
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle size={12} color="#10b981" />
              <span>Secure Govt Portal</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <HelpCircle size={12} />
              <span>Need Help?</span>
            </span>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer style={{
        padding: '20px 48px',
        textAlign: 'center',
        fontSize: 10,
        fontWeight: 600,
        color: '#718096',
        zIndex: 10
      }}>
        <span>© {new Date().getFullYear()} Department of Grievances and Public Relations. All Rights Reserved. • </span>
        <a href="#" style={{ color: '#718096', textDecoration: 'none' }}>Privacy Policy</a>
        <span> • </span>
        <a href="#" style={{ color: '#718096', textDecoration: 'none' }}>Terms of Use</a>
      </footer>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 600px) {
          form > div:first-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
