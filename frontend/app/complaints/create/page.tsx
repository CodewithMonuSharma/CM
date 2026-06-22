'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Upload, MapPin, Shield, Loader2, CheckCircle,
  Camera, X, Navigation, AlertCircle, Image as ImageIcon, Brain, Zap, Building2
} from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';


type GpsState = 'idle' | 'loading' | 'success' | 'error';

type AiPreview = {
  priority: 'low' | 'medium' | 'high' | 'critical';
  urgencyScore: number;
  reasoning: string[];
  suggestedDepartment: string | null;
} | null;

const PRIORITY_CFG = {
  critical: { color: '#dc2626', bg: '#fff1f2', border: '#fecaca', label: 'CRITICAL 🔴' },
  high:     { color: '#d97706', bg: '#fffbeb', border: '#fde68a', label: 'HIGH 🟠' },
  medium:   { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', label: 'MEDIUM 🔵' },
  low:      { color: '#059669', bg: '#f0fdf4', border: '#a7f3d0', label: 'LOW 🟢' },
};

export default function SubmitComplaintPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const aiDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // AI preview state
  const [aiPreview, setAiPreview] = useState<AiPreview>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    locationAddress: '',
    district: '',
    citizenPhone: user?.phone || '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    images: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<any>(null);
  const [error, setError] = useState('');

  // Debounced AI preview — fires 800ms after user stops typing
  const triggerAiPreview = useCallback((title: string, description: string) => {
    if (aiDebounceRef.current) clearTimeout(aiDebounceRef.current);
    if (!title.trim() && !description.trim()) { setAiPreview(null); return; }
    if ((title + description).trim().length < 10) return; // Too short
    aiDebounceRef.current = setTimeout(async () => {
      setAiLoading(true);
      try {
        const { data } = await api.post('/ai/preview', { title, description });
        if (data.success) setAiPreview(data.data);
      } catch { /* silent */ } finally {
        setAiLoading(false);
      }
    }, 800);
  }, []);

  // GPS state
  const [gpsState, setGpsState] = useState<GpsState>('idle');
  const [gpsAddress, setGpsAddress] = useState('');

  // Image state
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data.data.categories)).catch(() => {});
  }, []);

  const DISTRICTS = [
    'New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi',
    'North West Delhi', 'South West Delhi', 'Central Delhi', 'North East Delhi', 'Shahdara',
  ];

  // ── GPS CAPTURE ────────────────────────────────────────────────────────────
  const captureGPS = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setGpsState('loading');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setForm(p => ({ ...p, latitude, longitude }));

        // Reverse-geocode using Open Street Map Nominatim (free, no API key needed)
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const geo = await resp.json();
          const addr = geo.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setGpsAddress(addr);
          // Auto-fill location address if empty
          setForm(p => ({
            ...p,
            latitude,
            longitude,
            locationAddress: p.locationAddress || addr,
          }));
          setGpsState('success');
          toast.success(`GPS captured (±${Math.round(accuracy)}m accuracy)`);
        } catch {
          setGpsAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          setForm(p => ({ ...p, latitude, longitude }));
          setGpsState('success');
          toast.success('GPS coordinates captured');
        }
      },
      (err) => {
        setGpsState('error');
        const messages: Record<number, string> = {
          1: 'Location permission denied. Please allow location access.',
          2: 'Location unavailable. Check GPS/network.',
          3: 'Location request timed out.',
        };
        toast.error(messages[err.code] || 'Failed to get location.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  // ── IMAGE SELECTION (gallery / camera) ────────────────────────────────────
  const handleImageFiles = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (newFiles.length === 0) { toast.error('Only image files are accepted.'); return; }

    const combined = [...selectedImages, ...newFiles].slice(0, 5); // max 5
    setSelectedImages(combined);

    // Generate preview URLs
    const previews: string[] = [];
    combined.forEach(file => {
      const url = URL.createObjectURL(file);
      previews.push(url);
    });
    setImagePreviews(previews);
    toast.success(`${combined.length} photo(s) selected`);
  };

  const removeImage = (index: number) => {
    const imgs = selectedImages.filter((_, i) => i !== index);
    const prevs = imagePreviews.filter((_, i) => i !== index);
    setSelectedImages(imgs);
    setImagePreviews(prevs);
    // Also clear from form if already uploaded
    setForm(p => ({ ...p, images: p.images.filter((_, i) => i !== index) }));
  };

  // Upload images to backend → Cloudinary
  const uploadImages = async (): Promise<string[]> => {
    if (selectedImages.length === 0) return [];
    setUploadingImages(true);
    try {
      const formData = new FormData();
      selectedImages.forEach(f => formData.append('images', f));
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data.urls as string[];
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  // ── FORM SUBMIT ────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.categoryId) {
      setError('Title, description, and category are required'); return;
    }
    if (!user && !form.citizenPhone) { setError('Phone number is required'); return; }
    setLoading(true); setError('');

    try {
      // Upload images first if any selected
      let imageUrls: string[] = form.images;
      if (selectedImages.length > 0) {
        imageUrls = await uploadImages();
      }

      const payload: any = {
        ...form,
        images: imageUrls,
      };
      if (user) payload.citizenId = user._id;
      else payload.citizenId = 'anonymous';

      const { data } = await api.post('/complaints', payload);
      setSuccess(data.data.complaint);
      toast.success('Complaint submitted successfully!');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  // ── SUCCESS SCREEN ─────────────────────────────────────────────────────────
  if (success) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--color-bg)' }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <CheckCircle size={36} color="#10b981" />
        </div>
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>Complaint Submitted!</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 20 }}>Your complaint has been registered successfully.</p>
        <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 10, padding: '16px 24px', marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 4 }}>Your Ticket Number</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#60a5fa', letterSpacing: 2 }}>{success.ticketNumber}</div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>Save this for tracking your complaint</div>
        </div>
        {/* Show uploaded photo count if any */}
        {success.images?.length > 0 && (
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 16 }}>
            📷 {success.images.length} photo(s) attached to your complaint
          </div>
        )}
        {form.latitude && (
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 16 }}>
            📍 GPS location recorded with your complaint
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link href={`/track?ticket=${success.ticketNumber}`} className="btn btn-primary">Track Complaint</Link>
          <Link href="/" className="btn btn-secondary">Back to Home</Link>
        </div>
      </div>
    </div>
  );

  // ── FORM ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#f5f8fc', padding: '0 0 60px' }}>
      {!user && (
        <nav style={{
          background: '#ffffff', borderBottom: '1px solid #e2e8f0',
          padding: '0 32px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          position: 'sticky', top: 0, zIndex: 90,
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <Shield size={20} color="#0b3c73" />
            <span style={{ fontWeight: 800, color: '#0b3c73' }}>CM Grievance Dashboard</span>
          </Link>
          <Link href="/login" className="btn btn-primary btn-sm">Login</Link>
        </nav>
      )}

      <div style={{ maxWidth: 720, margin: '40px auto', padding: '0 24px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Submit a Complaint</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>Report a civic issue and track it to resolution</p>
        </div>

        <div className="card" style={{ padding: 28 }}>
          {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 20 }}>

              {/* Title */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Complaint Title *</label>
                <input className="input-field" placeholder="e.g., Large pothole on main road" value={form.title}
                  onChange={e => {
                    setForm(p => ({ ...p, title: e.target.value }));
                    triggerAiPreview(e.target.value, form.description);
                  }} />
              </div>

              {/* Category */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Category *</label>
                <select className="select-field" value={form.categoryId}
                  onChange={e => setForm(p => ({ ...p, categoryId: e.target.value }))}>
                  <option value="">Select a category</option>
                  {categories.map(c => (
                    <option key={c._id} value={c._id}>{c.categoryName} — {c.departmentId?.name}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Description *</label>
                <textarea className="input-field" placeholder="Describe the issue in detail..." rows={4}
                  value={form.description} onChange={e => {
                    setForm(p => ({ ...p, description: e.target.value }));
                    triggerAiPreview(form.title, e.target.value);
                  }}
                  style={{ resize: 'vertical' }} />
              </div>

              {/* ── AI PRIORITY PREVIEW ───────────────────────────────────── */}
              {(aiLoading || aiPreview) && (
                <div style={{
                  border: `1.5px solid ${aiPreview ? PRIORITY_CFG[aiPreview.priority].border : '#e2e8f0'}`,
                  borderRadius: 10, padding: 16,
                  background: aiPreview ? PRIORITY_CFG[aiPreview.priority].bg : 'var(--color-bg-secondary)',
                  transition: 'all 0.3s ease',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <div style={{
                      width: 26, height: 26, borderRadius: 6,
                      background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {aiLoading ? <Loader2 size={12} color="#fff" style={{ animation: 'spin 0.8s linear infinite' }} /> : <Brain size={12} color="#fff" />}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#4a5568' }}>
                      {aiLoading ? 'AI is analyzing your complaint...' : 'AI Priority Prediction'}
                    </span>
                    {aiPreview && (
                      <span style={{
                        fontSize: 10, fontWeight: 800, letterSpacing: '0.05em',
                        padding: '2px 8px', borderRadius: 4,
                        color: PRIORITY_CFG[aiPreview.priority].color,
                        backgroundColor: 'rgba(0,0,0,0.06)',
                      }}>{PRIORITY_CFG[aiPreview.priority].label}</span>
                    )}
                  </div>

                  {aiPreview && !aiLoading && (
                    <>
                      {/* Urgency score bar */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <span style={{ fontSize: 11, color: '#718096', fontWeight: 600, minWidth: 80 }}>Urgency Score</span>
                        <div style={{ flex: 1, height: 6, backgroundColor: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                          <div style={{
                            width: `${aiPreview.urgencyScore}%`, height: '100%',
                            backgroundColor: PRIORITY_CFG[aiPreview.priority].color,
                            borderRadius: 999, transition: 'width 0.6s ease',
                          }} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 800, color: PRIORITY_CFG[aiPreview.priority].color, minWidth: 36 }}>
                          {aiPreview.urgencyScore}/100
                        </span>
                      </div>

                      {/* Suggested department */}
                      {aiPreview.suggestedDepartment && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, color: '#4a5568' }}>
                          <Building2 size={12} color="#718096" />
                          <span>Suggested routing: <strong>{aiPreview.suggestedDepartment}</strong></span>
                        </div>
                      )}

                      {/* Reasoning chips */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {aiPreview.reasoning.slice(0, 3).map((r, i) => (
                          <span key={i} style={{
                            fontSize: 10, padding: '3px 8px', borderRadius: 999,
                            backgroundColor: 'rgba(0,0,0,0.06)', color: '#4a5568', fontWeight: 600,
                          }}>{r}</span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ── GPS LOCATION SECTION ──────────────────────────────────── */}
              <div style={{
                border: '1px solid var(--color-border)',
                borderRadius: 10,
                padding: 18,
                background: gpsState === 'success' ? 'rgba(16,185,129,0.05)' : 'rgba(59,130,246,0.04)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Navigation size={15} color={gpsState === 'success' ? '#10b981' : '#3b82f6'} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)' }}>GPS Location</span>
                    {gpsState === 'success' && (
                      <span style={{ fontSize: 10, fontWeight: 700, backgroundColor: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: 999 }}>CAPTURED</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={captureGPS}
                    disabled={gpsState === 'loading'}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 14px', borderRadius: 8, border: 'none',
                      backgroundColor: gpsState === 'success' ? '#10b981' : '#3b82f6',
                      color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      opacity: gpsState === 'loading' ? 0.7 : 1,
                    }}
                  >
                    {gpsState === 'loading' ? (
                      <><Loader2 size={12} style={{ animation: 'spin 0.8s linear infinite' }} /> Locating...</>
                    ) : gpsState === 'success' ? (
                      <><CheckCircle size={12} /> Update GPS</>
                    ) : (
                      <><MapPin size={12} /> Capture GPS</>
                    )}
                  </button>
                </div>

                {gpsState === 'error' && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '8px 12px', backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 8, marginBottom: 12 }}>
                    <AlertCircle size={13} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
                    <span style={{ fontSize: 11, color: '#ef4444' }}>Could not get location. Please enter the address manually below, or check your browser permissions.</span>
                  </div>
                )}

                {gpsState === 'success' && form.latitude && (
                  <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', background: 'var(--color-bg-secondary)', padding: '4px 10px', borderRadius: 6 }}>
                      📍 Lat: <strong>{form.latitude.toFixed(6)}</strong>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', background: 'var(--color-bg-secondary)', padding: '4px 10px', borderRadius: 6 }}>
                      📍 Lng: <strong>{form.longitude!.toFixed(6)}</strong>
                    </div>
                  </div>
                )}

                {/* Address + District */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 4 }}>
                      Location Address
                    </label>
                    <input className="input-field" placeholder="Street, Area, Landmark" value={form.locationAddress}
                      onChange={e => setForm(p => ({ ...p, locationAddress: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 4 }}>District</label>
                    <select className="select-field" value={form.district} onChange={e => setForm(p => ({ ...p, district: e.target.value }))}>
                      <option value="">Select district</option>
                      {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* ── PHOTO UPLOAD SECTION ──────────────────────────────────── */}
              <div style={{
                border: '1px solid var(--color-border)',
                borderRadius: 10,
                padding: 18,
                background: 'rgba(139,92,246,0.04)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <Camera size={15} color="#8b5cf6" />
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)' }}>Photo Evidence</span>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>(up to 5 photos, optional)</span>
                </div>

                {/* Upload Buttons */}
                <div style={{ display: 'flex', gap: 10, marginBottom: imagePreviews.length > 0 ? 16 : 0 }}>
                  {/* Camera capture (opens device camera on mobile) */}
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      padding: '10px 0', borderRadius: 8,
                      border: '2px dashed rgba(139,92,246,0.4)',
                      background: 'rgba(139,92,246,0.06)',
                      color: '#8b5cf6', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    <Camera size={15} /> Take Photo
                  </button>

                  {/* Gallery / file picker */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      padding: '10px 0', borderRadius: 8,
                      border: '2px dashed rgba(59,130,246,0.4)',
                      background: 'rgba(59,130,246,0.06)',
                      color: '#3b82f6', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    <ImageIcon size={15} /> Choose from Gallery
                  </button>
                </div>

                {/* Hidden file inputs */}
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  style={{ display: 'none' }}
                  onChange={e => handleImageFiles(e.target.files)}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={e => handleImageFiles(e.target.files)}
                />

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {imagePreviews.map((src, i) => (
                      <div
                        key={i}
                        style={{
                          position: 'relative',
                          width: 88,
                          height: 88,
                          borderRadius: 8,
                          overflow: 'hidden',
                          border: '2px solid var(--color-border)',
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`Preview ${i + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          style={{
                            position: 'absolute', top: 3, right: 3,
                            width: 20, height: 20, borderRadius: '50%',
                            background: 'rgba(0,0,0,0.65)', border: 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', color: '#fff',
                          }}
                        >
                          <X size={11} />
                        </button>
                        {/* GPS badge on all photos */}
                        {gpsState === 'success' && (
                          <div style={{
                            position: 'absolute', bottom: 3, left: 3,
                            background: 'rgba(16,185,129,0.85)',
                            borderRadius: 4, padding: '1px 4px',
                            fontSize: 8, fontWeight: 700, color: '#fff',
                          }}>
                            GPS
                          </div>
                        )}
                      </div>
                    ))}
                    {/* Add more button */}
                    {selectedImages.length < 5 && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                          width: 88, height: 88, borderRadius: 8,
                          border: '2px dashed var(--color-border)',
                          background: 'var(--color-bg-secondary)',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                          gap: 4, cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: 11,
                        }}
                      >
                        <Upload size={16} />
                        <span>Add More</span>
                      </button>
                    )}
                  </div>
                )}

                {uploadingImages && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 12, color: '#8b5cf6' }}>
                    <Loader2 size={13} style={{ animation: 'spin 0.8s linear infinite' }} />
                    Uploading {selectedImages.length} photo(s) to secure storage...
                  </div>
                )}
              </div>

              {/* Phone (anonymous users) */}
              {!user && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 6 }}>Phone Number *</label>
                  <input className="input-field" placeholder="10-digit mobile number" value={form.citizenPhone}
                    onChange={e => setForm(p => ({ ...p, citizenPhone: e.target.value }))} />
                </div>
              )}

              {/* Submit */}
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 18, display: 'flex', gap: 12 }}>
                <button id="submit-complaint-btn" type="submit" className="btn btn-primary" style={{ flex: 1 }}
                  disabled={loading || uploadingImages}>
                  {loading || uploadingImages ? (
                    <><Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                      {uploadingImages ? 'Uploading photos...' : 'Submitting...'}</>
                  ) : (
                    <><Upload size={14} /> Submit Complaint</>
                  )}
                </button>
                <Link href="/" className="btn btn-secondary">Cancel</Link>
              </div>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
