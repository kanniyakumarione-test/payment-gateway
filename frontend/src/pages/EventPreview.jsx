import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, MapPin, User, Phone, Loader2, Share2,
  Eye, EyeOff, Lock, Sparkles, CheckCircle2, Camera, ArrowRight, CalendarPlus
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { applyInviteSeo } from '../lib/seo';
import { parseEventDescription } from '../lib/eventMeta';

const THEME_CONFIG = {
  midnight: {
    bg: '#09090b',
    surface: 'rgba(24, 24, 27, 0.78)',
    surfaceSolid: '#18181b',
    text: '#fafafa',
    muted: '#a1a1aa',
    primary: '#818cf8',
    accent: '#f472b6',
    border: 'rgba(255, 255, 255, 0.1)',
    inputBg: 'rgba(255, 255, 255, 0.05)',
    glow: 'radial-gradient(ellipse 70% 50% at 80% 0%, rgba(129, 140, 248, 0.22), transparent), radial-gradient(ellipse 60% 45% at 15% 80%, rgba(244, 114, 182, 0.14), transparent)',
    btnText: '#09090b',
    btnBg: '#fafafa'
  },
  classic: {
    bg: '#faf7f2',
    surface: 'rgba(255, 255, 255, 0.88)',
    surfaceSolid: '#ffffff',
    text: '#141312',
    muted: '#6b655e',
    primary: '#b8860b',
    accent: '#9f1239',
    border: 'rgba(20, 19, 18, 0.09)',
    inputBg: '#f6f2eb',
    glow: 'radial-gradient(ellipse 70% 50% at 85% 0%, rgba(184, 134, 11, 0.14), transparent), radial-gradient(ellipse 55% 45% at 10% 80%, rgba(159, 18, 57, 0.08), transparent)',
    btnText: '#faf7f2',
    btnBg: '#141312'
  },
  floral: {
    bg: '#fff5f7',
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceSolid: '#ffffff',
    text: '#3b0a20',
    muted: '#884d67',
    primary: '#db2777',
    accent: '#be185d',
    border: 'rgba(219, 39, 119, 0.14)',
    inputBg: '#fff0f3',
    glow: 'radial-gradient(ellipse 70% 50% at 80% 0%, rgba(244, 114, 182, 0.2), transparent), radial-gradient(ellipse 55% 45% at 15% 80%, rgba(251, 191, 36, 0.12), transparent)',
    btnText: '#ffffff',
    btnBg: '#be185d'
  },
  minimal: {
    bg: '#f6f7f9',
    surface: 'rgba(255, 255, 255, 0.92)',
    surfaceSolid: '#ffffff',
    text: '#09090b',
    muted: '#71717a',
    primary: '#09090b',
    accent: '#6366f1',
    border: 'rgba(9, 9, 11, 0.08)',
    inputBg: '#f4f4f5',
    glow: 'radial-gradient(ellipse 70% 50% at 80% 0%, rgba(99, 102, 241, 0.1), transparent)',
    btnText: '#fafafa',
    btnBg: '#09090b'
  }
};

const EventPreview = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(() => localStorage.getItem(`unlocked_${id}`) === 'true');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [rsvpData, setRsvpData] = useState({
    guest_name: '',
    guest_count: 1,
    status: 'attending',
    dietary_restrictions: '',
    guest_message: ''
  });
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState(false);
  const [isOpened, setIsOpened] = useState(false);

  const [photos, setPhotos] = useState([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploaderName, setUploaderName] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const containerRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setEvent(data);
        if (!data.password) setIsUnlocked(true);

        const { data: photoData } = await supabase
          .from('event_photos')
          .select('*')
          .eq('event_id', id)
          .eq('approved', true)
          .order('created_at', { ascending: false });

        if (photoData) setPhotos(photoData);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  useEffect(() => {
    if (!event) return;
    applyInviteSeo(event, id);
  }, [event, id]);

  useEffect(() => {
    if (!event) return;

    const targetDate = new Date(`${event.event_date}T${event.event_time || '00:00'}`).getTime();
    if (Number.isNaN(targetDate)) return;

    const updateTimer = () => {
      const distance = targetDate - Date.now();
      if (distance < 0) {
        setTimeLeft(null);
        return false;
      }
      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
      return true;
    };

    if (!updateTimer()) return;
    const interval = setInterval(() => {
      if (!updateTimer()) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [event]);

  const compressImage = (file, maxKb = 100) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (ev) => {
        const img = new Image();
        img.src = ev.target.result;
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_WIDTH = 800;

          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          let quality = 0.8;
          let blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
          while (blob.size > maxKb * 1024 && quality > 0.1) {
            quality -= 0.1;
            blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
          }
          resolve(blob);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;

    if (!uploaderName.trim()) {
      alert('Please enter your name before uploading a photo so the host knows who to thank!');
      return;
    }

    const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (
      !CLOUD_NAME ||
      !UPLOAD_PRESET ||
      CLOUD_NAME.includes('YOUR_') ||
      UPLOAD_PRESET.includes('YOUR_') ||
      CLOUD_NAME.includes('your_') ||
      UPLOAD_PRESET.includes('your_')
    ) {
      alert('Photo uploads are not configured yet (Cloudinary keys in .env are still placeholders).');
      return;
    }

    setUploadingPhoto(true);
    try {
      const compressedBlob = await compressImage(file);
      const data = new FormData();
      data.append('file', compressedBlob, 'guest_memory.jpg');
      data.append('upload_preset', UPLOAD_PRESET);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: data
      });

      const result = await res.json();
      if (!res.ok || !result.secure_url) throw new Error(result.error?.message || 'Upload failed');

      const { error } = await supabase
        .from('event_photos')
        .insert([{
          event_id: id,
          image_url: result.secure_url,
          uploaded_by_name: uploaderName,
          approved: false
        }])
        .select();

      if (error) throw error;
      alert('Photo uploaded and sent for host approval.');
    } catch {
      alert('Failed to upload photo. Please try again.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#09090b' }}>
        <Loader2 className="animate-spin" size={40} color="#818cf8" />
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#09090b', color: '#fafafa', textAlign: 'center', padding: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.65rem' }}>Invitation Not Found</h2>
          <p style={{ color: '#a1a1aa' }}>This invitation link may be incorrect or removed.</p>
        </div>
      </div>
    );
  }

  const isEventExpired = (() => {
    if (!event.expiry_date) return false;
    const parts = event.expiry_date.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
    const expiryEnd = new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999);
    return expiryEnd < new Date();
  })();

  if (isEventExpired) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#09090b', color: '#fafafa', textAlign: 'center', padding: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.65rem' }}>Invitation Expired</h2>
          <p style={{ color: '#a1a1aa' }}>This celebration link is no longer active.</p>
        </div>
      </div>
    );
  }

  const isWedding = event.type === 'Wedding';
  const themeKey = event.theme || 'midnight';
  const currentTheme = THEME_CONFIG[themeKey] || THEME_CONFIG.midnight;

  const {
    description: eventDescription,
    profileImage: eventProfileImage,
    schedule: eventSchedule
  } = parseEventDescription(event?.description || '');

  const getGoogleCalendarUrl = () => {
    try {
      const start = new Date(`${event.event_date}T${event.event_time || '12:00'}`);
      if (Number.isNaN(start.getTime())) return '';
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
      const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: event.title || 'Event Invitation',
        dates: `${fmt(start)}/${fmt(end)}`,
        details: eventDescription || `Hosted by ${event.host_name || 'KKDesign'}`,
        location: (event.venue || '').split(' | @')[0]
      });
      return `https://calendar.google.com/calendar/render?${params.toString()}`;
    } catch {
      return '';
    }
  };

  const handleDownloadIcs = () => {
    const start = new Date(`${event.event_date}T${event.event_time || '12:00'}`);
    if (Number.isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const cleanVenue = (event.venue || '').split(' | @')[0].replace(/\n/g, ' ');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//KKDesign Studio//Event Invitation//EN',
      'BEGIN:VEVENT',
      `UID:${id}@kkdesign`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${(event.title || 'Event').replace(/[\r\n]/g, ' ')}`,
      `DESCRIPTION:${(eventDescription || '').replace(/[\r\n]/g, ' ')}`,
      `LOCATION:${cleanVenue}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(event.title || 'event').replace(/[^a-z0-9]/gi, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    try {
      const [hours, minutes] = timeStr.split(':');
      const h = parseInt(hours, 10);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const displayHours = h % 12 || 12;
      return `${displayHours}:${minutes} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  const getVenueDetails = (venueStr) => {
    if (!venueStr) return { address: 'Venue to be announced', mapUrl: '' };
    if (venueStr.includes(' | @')) {
      const [address, coords] = venueStr.split(' | @');
      return {
        address,
        mapUrl: `https://www.google.com/maps/dir/?api=1&destination=${coords}`
      };
    }
    return {
      address: venueStr,
      mapUrl: `https://www.google.com/maps/search/${encodeURIComponent(venueStr)}`
    };
  };

  const venueInfo = getVenueDetails(event.venue);
  const formattedDate = new Date(event.event_date).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  if (event.password && !isUnlocked) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: currentTheme.bg,
        color: currentTheme.text,
        padding: '1.5rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', inset: 0, background: currentTheme.glow, pointerEvents: 'none' }} />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          style={{
            background: currentTheme.surface,
            backdropFilter: 'blur(24px)',
            padding: isMobile ? '2.25rem 1.5rem' : '3rem 2.5rem',
            borderRadius: '1.75rem',
            border: `1px solid ${currentTheme.border}`,
            textAlign: 'center',
            maxWidth: '420px',
            width: '100%',
            position: 'relative',
            zIndex: 1,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.14)'
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '18px',
            background: `${currentTheme.primary}18`,
            border: `1px solid ${currentTheme.primary}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem'
          }}>
            <Lock size={24} color={currentTheme.primary} />
          </div>

          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '0.5rem' }}>Private Invitation</h2>
          <p style={{ color: currentTheme.muted, fontSize: '0.92rem', marginBottom: '1.75rem' }}>
            Enter the event passcode to unlock this invitation.
          </p>

          <form onSubmit={(e) => {
            e.preventDefault();
            if (passwordInput === event.password) {
              setIsUnlocked(true);
              localStorage.setItem(`unlocked_${id}`, 'true');
            } else {
              setPasswordError(true);
            }
          }}>
            <motion.div
              animate={passwordError ? { x: [-8, 8, -8, 8, 0] } : {}}
              transition={{ duration: 0.4 }}
              style={{ position: 'relative', marginBottom: '1rem' }}
            >
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter Passcode"
                value={passwordInput}
                onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(false); }}
                style={{
                  width: '100%',
                  padding: '0.95rem 3rem 0.95rem 1.15rem',
                  borderRadius: '0.95rem',
                  border: `1.5px solid ${passwordError ? '#e11d48' : currentTheme.border}`,
                  background: currentTheme.inputBg,
                  color: currentTheme.text,
                  outline: 'none',
                  textAlign: 'center',
                  fontSize: '1rem',
                  letterSpacing: '0.12em',
                  fontWeight: 600
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.95rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: currentTheme.muted,
                  cursor: 'pointer',
                  display: 'flex'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </motion.div>

            {passwordError && (
              <p style={{ color: '#e11d48', fontSize: '0.82rem', fontWeight: 600, marginBottom: '1rem' }}>
                Incorrect passcode. Please try again.
              </p>
            )}

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.95rem',
                borderRadius: '0.95rem',
                border: 'none',
                background: currentTheme.btnBg,
                color: currentTheme.btnText,
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer'
              }}
            >
              Unlock Invitation
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        background: currentTheme.bg,
        color: currentTheme.text,
        minHeight: '100vh',
        overflowX: 'hidden',
        position: 'relative'
      }}
    >
      {/* Ambient Themed Glow */}
      <div style={{ position: 'fixed', inset: 0, background: currentTheme.glow, pointerEvents: 'none', zIndex: 0 }} />

      {/* CURATED INVITATION COVER OVERLAY */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="invite-cover"
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
              background: currentTheme.bg
            }}
          >
            <div style={{ position: 'absolute', inset: 0, background: currentTheme.glow, pointerEvents: 'none' }} />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55 }}
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '480px',
                background: currentTheme.surface,
                backdropFilter: 'blur(24px)',
                border: `1px solid ${currentTheme.border}`,
                borderRadius: '2rem',
                padding: isMobile ? '2.5rem 1.5rem' : '3.25rem 2.75rem',
                textAlign: 'center',
                boxShadow: '0 32px 80px rgba(0, 0, 0, 0.16)'
              }}
            >
              {/* Inner hairline frame */}
              <div style={{
                position: 'absolute',
                inset: '10px',
                borderRadius: '1.5rem',
                border: `1px solid ${currentTheme.primary}28`,
                pointerEvents: 'none'
              }} />

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.9rem',
                borderRadius: '999px',
                background: `${currentTheme.primary}14`,
                color: currentTheme.primary,
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                marginBottom: '1.5rem'
              }}>
                <Sparkles size={12} /> {event.type} Invitation
              </div>

              <h1 style={{
                fontSize: 'clamp(2rem, 6vw, 2.85rem)',
                fontWeight: 800,
                lineHeight: 1.08,
                marginBottom: '0.85rem',
                color: currentTheme.text
              }}>
                {event.title}
              </h1>

              <p style={{
                color: currentTheme.muted,
                fontSize: '0.925rem',
                marginBottom: '2rem'
              }}>
                {formattedDate}
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsOpened(true)}
                style={{
                  padding: '0.95rem 2rem',
                  borderRadius: '999px',
                  border: 'none',
                  background: currentTheme.btnBg,
                  color: currentTheme.btnText,
                  fontWeight: 700,
                  fontSize: '0.925rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  boxShadow: '0 12px 28px rgba(0, 0, 0, 0.18)'
                }}
              >
                Open Invitation <ArrowRight size={16} />
              </motion.button>

              {event.host_name && (
                <div style={{ marginTop: '1.75rem', fontSize: '0.78rem', color: currentTheme.muted }}>
                  Hosted by <strong style={{ color: currentTheme.text }}>{event.host_name}</strong>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN INVITATION CONTENT */}
      <main style={{ position: 'relative', zIndex: 1 }}>
        {/* 1. HERO SECTION */}
        <section style={{
          minHeight: isMobile ? '82vh' : '90vh',
          width: '100%',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isMobile ? '4.5rem 1.25rem 3.5rem' : '6rem 2rem 5rem',
          overflow: 'hidden'
        }}>
          {/* Background Image with Scrim */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: event.image_url
              ? `url(${event.image_url})`
              : `url(https://images.unsplash.com/photo-${isWedding ? '1519225421118-df3d51945524' : '1530103862676-de30951306f3'}?auto=format&fit=crop&q=80)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: themeKey === 'midnight' ? 0.28 : 0.16,
            filter: 'saturate(0.9)'
          }} />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(to bottom, ${currentTheme.bg}40 0%, ${currentTheme.bg} 95%)`
          }} />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isOpened ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
            style={{ position: 'relative', zIndex: 2, maxWidth: '880px', width: '100%', textAlign: 'center' }}
          >
            {eventProfileImage && (
              <div style={{
                width: isMobile ? '120px' : '150px',
                height: isMobile ? '120px' : '150px',
                borderRadius: '50%',
                border: `3px solid ${currentTheme.primary}`,
                padding: '4px',
                margin: '0 auto 1.75rem',
                background: currentTheme.surfaceSolid,
                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.16)'
              }}>
                <img
                  src={eventProfileImage}
                  alt="Celebrant"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                />
              </div>
            )}

            <div style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: currentTheme.primary,
              marginBottom: '1rem'
            }}>
              Join Us For The {event.type}
            </div>

            <h1 style={{
              fontSize: 'clamp(2.75rem, 8vw, 5.5rem)',
              fontWeight: 800,
              lineHeight: 1.02,
              marginBottom: '1.25rem',
              color: currentTheme.text
            }}>
              {event.title}
            </h1>

            <p style={{
              fontSize: 'clamp(0.98rem, 2vw, 1.15rem)',
              color: currentTheme.muted,
              marginBottom: '2.5rem',
              fontWeight: 500
            }}>
              {formattedDate} · {formatTime(event.event_time)}
            </p>

            {/* LIVE COUNTDOWN */}
            {timeLeft && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(64px, 108px))',
                justifyContent: 'center',
                gap: isMobile ? '0.6rem' : '1rem',
                marginBottom: '2.25rem'
              }}>
                {[
                  { label: 'Days', value: timeLeft.days },
                  { label: 'Hours', value: timeLeft.hours },
                  { label: 'Mins', value: timeLeft.minutes },
                  { label: 'Secs', value: timeLeft.seconds }
                ].map((unit, i) => (
                  <div
                    key={i}
                    style={{
                      background: currentTheme.surface,
                      backdropFilter: 'blur(16px)',
                      border: `1px solid ${currentTheme.border}`,
                      borderRadius: '1.15rem',
                      padding: isMobile ? '0.85rem 0.4rem' : '1.1rem 0.75rem',
                      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.08)'
                    }}
                  >
                    <div style={{ fontSize: isMobile ? '1.5rem' : '2rem', fontWeight: 800, fontFamily: 'Bricolage Grotesque, sans-serif', lineHeight: 1 }}>
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: currentTheme.primary, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.35rem' }}>
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => document.getElementById('rsvp-section')?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                padding: '0.95rem 2rem',
                borderRadius: '999px',
                border: 'none',
                background: currentTheme.btnBg,
                color: currentTheme.btnText,
                fontWeight: 700,
                fontSize: '0.925rem',
                cursor: 'pointer',
                boxShadow: '0 12px 28px rgba(0, 0, 0, 0.16)'
              }}
            >
              RSVP Now
            </button>
          </motion.div>
        </section>

        {/* 2. MESSAGE & EVENT DETAILS BENTO */}
        <section style={{ padding: isMobile ? '1.5rem 1.25rem 3.5rem' : '2rem 2rem 5rem', maxWidth: '1080px', margin: '0 auto' }}>
          {eventDescription && (
            <div style={{
              background: currentTheme.surface,
              backdropFilter: 'blur(18px)',
              border: `1px solid ${currentTheme.border}`,
              borderRadius: '1.5rem',
              padding: isMobile ? '1.75rem 1.35rem' : '2.75rem 3rem',
              textAlign: 'center',
              marginBottom: '1.5rem',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.05)'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: currentTheme.primary, marginBottom: '0.75rem' }}>
                A Note From Your Hosts
              </div>
              <p className="font-serif-accent" style={{ fontSize: 'clamp(1.35rem, 3vw, 1.85rem)', lineHeight: 1.5, color: currentTheme.text }}>
                “{eventDescription}”
              </p>
            </div>
          )}

          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: '1rem'
          }}>
            {/* Card 1: Date & Time */}
            <div style={{
              background: currentTheme.surface,
              backdropFilter: 'blur(18px)',
              border: `1px solid ${currentTheme.border}`,
              borderRadius: '1.4rem',
              padding: '1.75rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${currentTheme.primary}15`, color: currentTheme.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Clock size={20} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Date &amp; Time</h3>
                <div style={{ color: currentTheme.text, fontWeight: 600, fontSize: '0.95rem' }}>{formattedDate}</div>
                <div style={{ color: currentTheme.muted, fontSize: '0.9rem' }}>Starts at {formatTime(event.event_time)}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {getGoogleCalendarUrl() && (
                  <button
                    onClick={() => window.open(getGoogleCalendarUrl(), '_blank', 'noopener,noreferrer')}
                    style={{
                      padding: '0.6rem 0.9rem',
                      borderRadius: '0.8rem',
                      border: `1px solid ${currentTheme.border}`,
                      background: currentTheme.inputBg,
                      color: currentTheme.text,
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem'
                    }}
                  >
                    <CalendarPlus size={14} /> Google Cal
                  </button>
                )}
                <button
                  onClick={handleDownloadIcs}
                  style={{
                    padding: '0.6rem 0.9rem',
                    borderRadius: '0.8rem',
                    border: `1px solid ${currentTheme.border}`,
                    background: currentTheme.inputBg,
                    color: currentTheme.text,
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  .ics File
                </button>
              </div>
            </div>

            {/* Card 2: Venue */}
            <div style={{
              background: currentTheme.surface,
              backdropFilter: 'blur(18px)',
              border: `1px solid ${currentTheme.border}`,
              borderRadius: '1.4rem',
              padding: '1.75rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${currentTheme.accent}15`, color: currentTheme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={20} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>The Venue</h3>
                <p style={{ color: currentTheme.muted, fontSize: '0.92rem', lineHeight: 1.55 }}>{venueInfo.address}</p>
              </div>
              {venueInfo.mapUrl && (
                <button
                  onClick={() => window.open(venueInfo.mapUrl, '_blank', 'noopener,noreferrer')}
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: '0.8rem',
                    border: `1px solid ${currentTheme.border}`,
                    background: currentTheme.inputBg,
                    color: currentTheme.text,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    alignSelf: 'flex-start'
                  }}
                >
                  Open in Maps →
                </button>
              )}
            </div>

            {/* Card 3: Hosts */}
            <div style={{
              background: currentTheme.surface,
              backdropFilter: 'blur(18px)',
              border: `1px solid ${currentTheme.border}`,
              borderRadius: '1.4rem',
              padding: '1.75rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${currentTheme.primary}15`, color: currentTheme.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Your Hosts</h3>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{event.host_name}</div>
                <div style={{ color: currentTheme.muted, fontSize: '0.9rem' }}>{event.contact_number}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  onClick={() => window.open(`tel:${event.contact_number}`)}
                  style={{
                    padding: '0.65rem 0.95rem',
                    borderRadius: '0.8rem',
                    border: `1px solid ${currentTheme.border}`,
                    background: currentTheme.inputBg,
                    color: currentTheme.text,
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <Phone size={14} /> Call
                </button>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title: event.title, text: eventDescription, url: window.location.href }).catch(() => {});
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      alert('Invitation link copied!');
                    }
                  }}
                  style={{
                    padding: '0.65rem 0.95rem',
                    borderRadius: '0.8rem',
                    border: `1px solid ${currentTheme.border}`,
                    background: currentTheme.inputBg,
                    color: currentTheme.text,
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <Share2 size={14} /> Share
                </button>
              </div>
            </div>
          </div>

          {eventSchedule.length > 0 && (
            <div style={{
              marginTop: '1.5rem',
              background: currentTheme.surface,
              backdropFilter: 'blur(18px)',
              border: `1px solid ${currentTheme.border}`,
              borderRadius: '1.5rem',
              padding: isMobile ? '1.5rem 1.25rem' : '2.25rem'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: currentTheme.primary, marginBottom: '0.4rem' }}>
                Order of Events
              </div>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.35rem' }}>Celebration Schedule</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {eventSchedule.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isMobile ? '1fr' : '140px 1fr',
                      gap: isMobile ? '0.25rem' : '1.25rem',
                      padding: '1rem 1.15rem',
                      borderRadius: '1rem',
                      background: currentTheme.inputBg,
                      border: `1px solid ${currentTheme.border}`,
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: currentTheme.primary }}>
                      {item.time || 'TBA'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: currentTheme.text }}>{item.title}</div>
                      {item.note && (
                        <div style={{ fontSize: '0.84rem', color: currentTheme.muted, marginTop: '0.15rem' }}>{item.note}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 3. DIGITAL RSVP SECTION */}
        <section id="rsvp-section" style={{ padding: isMobile ? '1rem 1.25rem 4rem' : '1rem 2rem 5.5rem', maxWidth: '720px', margin: '0 auto' }}>
          <div style={{
            background: currentTheme.surface,
            backdropFilter: 'blur(24px)',
            border: `1px solid ${currentTheme.border}`,
            borderRadius: '1.75rem',
            padding: isMobile ? '1.75rem 1.35rem' : '2.75rem',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.08)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: currentTheme.primary }}>
                Digital RSVP
              </span>
              <h2 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.5rem)', fontWeight: 800, marginTop: '0.35rem' }}>
                Confirm Your Attendance
              </h2>
            </div>

            {rsvpSuccess ? (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{
                  textAlign: 'center',
                  padding: '2.5rem 1.5rem',
                  background: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: '1.25rem',
                  border: '1px solid rgba(16, 185, 129, 0.3)'
                }}
              >
                <CheckCircle2 size={42} color="#10b981" style={{ margin: '0 auto 1rem' }} />
                <h3 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem' }}>RSVP Recorded</h3>
                <p style={{ color: currentTheme.muted, fontSize: '0.95rem' }}>
                  Thank you, {rsvpData.guest_name}. The hosts have received your response.
                </p>
              </motion.div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setRsvpLoading(true);
                  try {
                    const { error } = await supabase.from('rsvps').insert([{
                      event_id: id,
                      guest_name: rsvpData.guest_name,
                      guest_count: rsvpData.guest_count,
                      status: rsvpData.status,
                      dietary_restrictions: rsvpData.dietary_restrictions || 'None',
                      guest_message: rsvpData.guest_message
                    }]);
                    if (error) throw error;
                    setRsvpSuccess(true);
                  } catch {
                    alert('Failed to send RSVP. Please try again.');
                  } finally {
                    setRsvpLoading(false);
                  }
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
              >
                <div>
                  <label style={{ display: 'block', marginBottom: '0.45rem', fontWeight: 600, fontSize: '0.82rem', color: currentTheme.muted }}>
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Enter your full name"
                    value={rsvpData.guest_name}
                    onChange={(e) => setRsvpData({ ...rsvpData, guest_name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.9rem 1rem',
                      background: currentTheme.inputBg,
                      border: `1px solid ${currentTheme.border}`,
                      borderRadius: '0.85rem',
                      color: currentTheme.text,
                      outline: 'none',
                      fontSize: '0.95rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.45rem', fontWeight: 600, fontSize: '0.82rem', color: currentTheme.muted }}>
                    Will You Attend?
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.65rem' }}>
                    {[
                      { value: 'attending', label: 'Joyfully Accepts' },
                      { value: 'declined', label: 'Regretfully Declines' }
                    ].map((option) => {
                      const selected = rsvpData.status === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setRsvpData({ ...rsvpData, status: option.value })}
                          style={{
                            padding: '0.85rem 1rem',
                            borderRadius: '0.85rem',
                            border: `1.5px solid ${selected ? currentTheme.primary : currentTheme.border}`,
                            background: selected ? `${currentTheme.primary}18` : currentTheme.inputBg,
                            color: selected ? currentTheme.primary : currentTheme.text,
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            cursor: 'pointer'
                          }}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.45rem', fontWeight: 600, fontSize: '0.82rem', color: currentTheme.muted }}>
                      Party Size
                    </label>
                    <select
                      value={rsvpData.guest_count}
                      onChange={(e) => setRsvpData({ ...rsvpData, guest_count: parseInt(e.target.value, 10) })}
                      style={{
                        width: '100%',
                        padding: '0.9rem 1rem',
                        background: currentTheme.inputBg,
                        border: `1px solid ${currentTheme.border}`,
                        borderRadius: '0.85rem',
                        color: currentTheme.text,
                        outline: 'none',
                        fontSize: '0.95rem',
                        cursor: 'pointer'
                      }}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n} style={{ background: currentTheme.surfaceSolid, color: currentTheme.text }}>
                          {n} Guest{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.45rem', fontWeight: 600, fontSize: '0.82rem', color: currentTheme.muted }}>
                      Dietary Notes (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Vegetarian, Nut Allergy"
                      value={rsvpData.dietary_restrictions}
                      onChange={(e) => setRsvpData({ ...rsvpData, dietary_restrictions: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.9rem 1rem',
                        background: currentTheme.inputBg,
                        border: `1px solid ${currentTheme.border}`,
                        borderRadius: '0.85rem',
                        color: currentTheme.text,
                        outline: 'none',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.45rem', fontWeight: 600, fontSize: '0.82rem', color: currentTheme.muted }}>
                    Message for the Host (Optional)
                  </label>
                  <textarea
                    placeholder="Share your wishes..."
                    value={rsvpData.guest_message}
                    onChange={(e) => setRsvpData({ ...rsvpData, guest_message: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.9rem 1rem',
                      background: currentTheme.inputBg,
                      border: `1px solid ${currentTheme.border}`,
                      borderRadius: '0.85rem',
                      color: currentTheme.text,
                      outline: 'none',
                      resize: 'vertical',
                      minHeight: '85px',
                      fontSize: '0.95rem'
                    }}
                  />
                </div>

                <button
                  disabled={rsvpLoading}
                  type="submit"
                  style={{
                    marginTop: '0.5rem',
                    width: '100%',
                    padding: '1rem',
                    background: currentTheme.btnBg,
                    color: currentTheme.btnText,
                    border: 'none',
                    borderRadius: '0.95rem',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {rsvpLoading ? <Loader2 className="animate-spin" size={18} /> : 'Confirm Reservation'}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* 4. COLLABORATIVE GUEST GALLERY */}
        {timeLeft === null && (
          <section style={{ padding: isMobile ? '1rem 1.25rem 4rem' : '1rem 2rem 5rem', maxWidth: '1080px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: currentTheme.primary }}>
                Shared Moments
              </span>
              <h2 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.5rem)', fontWeight: 800, marginTop: '0.3rem' }}>
                Memories &amp; Gallery
              </h2>
            </div>

            <div style={{
              background: currentTheme.surface,
              border: `1px solid ${currentTheme.border}`,
              borderRadius: '1.5rem',
              padding: isMobile ? '1.35rem' : '2rem',
              maxWidth: '680px',
              margin: '0 auto 2.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              <input
                type="text"
                placeholder="Your name (required before uploading)"
                value={uploaderName}
                onChange={(e) => setUploaderName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  background: currentTheme.inputBg,
                  border: `1px solid ${currentTheme.border}`,
                  borderRadius: '0.85rem',
                  color: currentTheme.text,
                  outline: 'none',
                  fontSize: '0.925rem'
                }}
              />
              <div style={{ position: 'relative' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  style={{ position: 'absolute', inset: 0, opacity: 0, cursor: uploadingPhoto ? 'not-allowed' : 'pointer', zIndex: 2 }}
                />
                <button
                  disabled={uploadingPhoto}
                  type="button"
                  style={{
                    width: '100%',
                    padding: '1.1rem',
                    background: 'transparent',
                    border: `1.5px dashed ${currentTheme.primary}`,
                    color: currentTheme.text,
                    borderRadius: '0.95rem',
                    fontWeight: 700,
                    fontSize: '0.925rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {uploadingPhoto ? <><Loader2 className="animate-spin" size={18} /> Uploading...</> : <><Camera size={18} color={currentTheme.primary} /> Tap to Upload a Photo</>}
                </button>
              </div>
            </div>

            {photos.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '1rem' }}>
                {photos.map((photo, index) => (
                  <motion.div
                    whileHover={{ y: -4, rotate: index % 2 === 0 ? 1 : -1 }}
                    transition={{ duration: 0.25 }}
                    key={photo.id}
                    style={{
                      position: 'relative',
                      borderRadius: '1.25rem',
                      overflow: 'hidden',
                      border: `1px solid ${currentTheme.border}`,
                      aspectRatio: '1',
                      boxShadow: '0 14px 30px rgba(0, 0, 0, 0.12)'
                    }}
                  >
                    <img src={photo.image_url} alt="Event Memory" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2rem 1rem 0.9rem', background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
                      <p style={{ color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>
                        Captured by {photo.uploaded_by_name}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1.5rem', border: `1px dashed ${currentTheme.border}`, borderRadius: '1.5rem', color: currentTheme.muted }}>
                No photos have been shared yet. Be the first!
              </div>
            )}
          </section>
        )}

        {/* FOOTER */}
        <footer style={{
          padding: '2.5rem 1.5rem 4rem',
          textAlign: 'center',
          borderTop: `1px solid ${currentTheme.border}`,
          maxWidth: '1080px',
          margin: '0 auto',
          color: currentTheme.muted,
          fontSize: '0.82rem'
        }}>
          <div style={{ fontWeight: 700, color: currentTheme.text, marginBottom: '0.25rem', fontFamily: 'Bricolage Grotesque, sans-serif' }}>
            KKDesign Studio
          </div>
          <div>Digital Invitations &amp; RSVP Atelier</div>
        </footer>
      </main>
    </div>
  );
};

export default EventPreview;
