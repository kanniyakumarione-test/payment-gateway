import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, MapPin, QrCode, Users,
  Lock, Calendar, Heart, Camera, CheckCircle2
} from 'lucide-react';
import Logo from '../components/Logo';
import FlamesGame from '../components/FlamesGame';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { applyPageSeo } from '../lib/seo';

const Landing = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    applyPageSeo({ path: '/' });
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
    });
    return () => unsubscribe();
  }, []);

  const bentoFeatures = [
    {
      icon: <MapPin size={20} color="#818cf8" />,
      title: 'Interactive Venue Pinning',
      desc: 'Pin your exact venue on standard or satellite maps with one-tap Google Maps directions for guests.',
      span: isMobile ? 'span 1' : 'span 2'
    },
    {
      icon: <Users size={20} color="#f472b6" />,
      title: 'Real-Time RSVP & Party Counts',
      desc: 'Track attending and declined guests, party sizes, and dietary notes live in your studio.',
      span: 'span 1'
    },
    {
      icon: <QrCode size={20} color="#fde047" />,
      title: 'High-Res Printable QR',
      desc: 'Generate and download crisp PNG QR codes for physical inserts and welcome boards.',
      span: 'span 1'
    },
    {
      icon: <Camera size={20} color="#34d399" />,
      title: 'Moderated Memory Wall',
      desc: 'Guests upload event photos after the celebration starts; you approve what goes live.',
      span: 'span 1'
    },
    {
      icon: <Lock size={20} color="#c084fc" />,
      title: 'Private Access & Expiry',
      desc: 'Protect intimate gatherings with an optional passcode and automatic link expiration date.',
      span: 'span 1'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#09090b',
      color: '#fafafa',
      overflowX: 'hidden',
      position: 'relative'
    }}>
      {/* Aurora Ambient Backdrop */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background:
          'radial-gradient(ellipse 65% 50% at 80% -10%, rgba(99, 102, 241, 0.22), transparent),' +
          'radial-gradient(ellipse 55% 45% at 10% 35%, rgba(236, 72, 153, 0.14), transparent),' +
          'radial-gradient(ellipse 50% 40% at 75% 85%, rgba(250, 204, 21, 0.08), transparent)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Floating Glass Navbar */}
      <nav style={{
        position: 'fixed',
        top: isMobile ? '0.75rem' : '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        width: isMobile ? 'calc(100% - 1.5rem)' : 'min(1200px, calc(100% - 2rem))',
        padding: isMobile ? '0.6rem 0.9rem' : '0.75rem 1.25rem',
        borderRadius: isMobile ? '1rem' : '1.25rem',
        background: 'rgba(24, 24, 27, 0.78)',
        backdropFilter: 'blur(20px) saturate(160%)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 100,
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)'
      }}>
        <Logo size={isMobile ? 28 : 32} dark />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {!isMobile && (
            <>
              <button
                onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ background: 'none', border: 'none', color: '#a1a1aa', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', padding: '0.5rem 0.75rem' }}
              >
                Features
              </button>
              <button
                onClick={() => document.getElementById('flames-section')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ background: 'none', border: 'none', color: '#a1a1aa', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', padding: '0.5rem 0.75rem' }}
              >
                FLAMES
              </button>
            </>
          )}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(isLoggedIn ? '/dashboard' : '/login')}
            style={{
              padding: isMobile ? '0.5rem 0.9rem' : '0.6rem 1.25rem',
              borderRadius: '0.75rem',
              border: 'none',
              background: '#fafafa',
              color: '#09090b',
              fontWeight: 700,
              fontSize: isMobile ? '0.78rem' : '0.85rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              whiteSpace: 'nowrap'
            }}
          >
            {isLoggedIn ? 'Open Studio' : 'Get Started'}
            <ArrowRight size={isMobile ? 13 : 15} />
          </motion.button>
        </div>
      </nav>

      {/* Hero Split Showcase */}
      <header style={{
        padding: isMobile ? '5.75rem 1.15rem 3.25rem' : '9.5rem 2rem 6rem',
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1.15fr 0.85fr',
        gap: isMobile ? '2.5rem' : '4rem',
        alignItems: 'center',
        position: 'relative',
        zIndex: 1
      }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          style={{ textAlign: isMobile ? 'center' : 'left' }}
        >
          <h1 style={{
            fontSize: 'clamp(2.4rem, 6vw, 4.75rem)',
            fontWeight: 800,
            lineHeight: 1.04,
            marginBottom: '1.25rem',
            color: '#fafafa'
          }}>
            Invitations that feel{' '}
            <span className="font-serif-accent" style={{
              fontSize: '1.1em',
              background: 'linear-gradient(120deg, #fde047 0%, #f472b6 50%, #818cf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              cinematic
            </span>{' '}
            from the first tap.
          </h1>

          <p style={{
            color: '#a1a1aa',
            fontSize: 'clamp(0.95rem, 2vw, 1.125rem)',
            lineHeight: 1.65,
            maxWidth: '540px',
            margin: isMobile ? '0 auto 1.85rem' : '0 0 2.25rem'
          }}>
            Create bespoke wedding, birthday, and celebration suites in minutes—complete with interactive maps, live countdowns, instant QR codes, and real-time guest RSVPs.
          </p>

          <div style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            gap: '0.75rem',
            justifyContent: isMobile ? 'center' : 'flex-start',
            alignItems: 'stretch'
          }}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(isLoggedIn ? '/dashboard' : '/login')}
              style={{
                padding: '0.95rem 1.75rem',
                borderRadius: '0.9rem',
                border: 'none',
                background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.55rem',
                boxShadow: '0 14px 34px rgba(99, 102, 241, 0.35)'
              }}
            >
              {isLoggedIn ? 'Go to Studio' : 'Create Your Invitation'}
              <ArrowRight size={17} />
            </motion.button>

            <button
              onClick={() => document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                padding: '0.95rem 1.5rem',
                borderRadius: '0.9rem',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                background: 'rgba(255, 255, 255, 0.04)',
                color: '#e4e4e7',
                fontWeight: 600,
                fontSize: '0.92rem',
                cursor: 'pointer'
              }}
            >
              Explore Features
            </button>
          </div>
        </motion.div>

        {/* Live Product Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotateY: -8 }}
          animate={{ opacity: 1, y: 0, rotateY: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          whileHover={{ y: -6 }}
          style={{
            background: 'linear-gradient(160deg, rgba(39, 39, 42, 0.8) 0%, rgba(24, 24, 27, 0.92) 100%)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '1.5rem',
            padding: isMobile ? '1.25rem' : '1.75rem',
            boxShadow: '0 32px 70px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
            position: 'relative'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#f472b6',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}>
              <Heart size={12} fill="#f472b6" /> Wedding Suite
            </span>
            <span style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              background: 'rgba(52, 211, 153, 0.12)',
              color: '#34d399',
              fontSize: '0.72rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}>
              <CheckCircle2 size={12} /> RSVP Live
            </span>
          </div>

          <div style={{
            padding: '2rem 1.5rem',
            borderRadius: '1.25rem',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.16), rgba(236, 72, 153, 0.14))',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            textAlign: 'center',
            marginBottom: '1.25rem'
          }}>
            <div style={{ fontSize: '0.75rem', color: '#d4d4d8', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Save the Date
            </div>
            <div style={{ fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: '2.1rem', fontWeight: 800, lineHeight: 1.1 }}>
              Aarav <span className="font-serif-accent" style={{ color: '#fde047' }}>&amp;</span> Meera
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.25rem', fontSize: '0.8rem', color: '#d4d4d8' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Calendar size={14} color="#818cf8" /> Dec 18</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><MapPin size={14} color="#f472b6" /> The Leela Palace</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem', marginBottom: '1.25rem' }}>
            {[
              { v: '18', l: 'Days' },
              { v: '06', l: 'Hrs' },
              { v: '42', l: 'Min' },
              { v: '15', l: 'Sec' }
            ].map((t, i) => (
              <div key={i} style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.07)',
                borderRadius: '0.85rem',
                padding: '0.65rem 0.25rem',
                textAlign: 'center'
              }}>
                <div style={{ fontWeight: 800, fontSize: '1.15rem', fontFamily: 'Bricolage Grotesque, sans-serif' }}>{t.v}</div>
                <div style={{ fontSize: '0.65rem', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t.l}</div>
              </div>
            ))}
          </div>

          <div style={{
            padding: '0.85rem 1rem',
            borderRadius: '0.9rem',
            background: '#fafafa',
            color: '#09090b',
            fontWeight: 700,
            fontSize: '0.85rem',
            textAlign: 'center'
          }}>
            Confirm Attendance →
          </div>
        </motion.div>
      </header>

      {/* Bento Features Grid */}
      <section id="features-section" style={{
        padding: isMobile ? '2rem 1.25rem 4rem' : '2rem 2rem 6rem',
        maxWidth: '1200px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#818cf8' }}>
            Built for Hosts
          </span>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginTop: '0.35rem' }}>
            Everything your celebration needs,{' '}
            <span className="font-serif-accent" style={{ color: '#f472b6' }}>effortlessly</span> organized.
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: '1rem'
        }}>
          {bentoFeatures.map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -4, borderColor: 'rgba(255, 255, 255, 0.2)' }}
              style={{
                gridColumn: item.span,
                background: 'rgba(24, 24, 27, 0.7)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '1.35rem',
                padding: '1.75rem',
                transition: 'border-color 0.2s ease'
              }}
            >
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '11px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                {item.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: '#fafafa' }}>
                {item.title}
              </h3>
              <p style={{ color: '#a1a1aa', fontSize: '0.9rem', lineHeight: 1.65 }}>
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FLAMES Section */}
      <section id="flames-section" style={{
        padding: isMobile ? '1rem 1.25rem 4rem' : '1rem 2rem 6rem',
        maxWidth: '1040px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{
          background: 'rgba(24, 24, 27, 0.78)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '1.75rem',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '2.25rem 1.5rem 0', textAlign: 'center' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f472b6' }}>
              Interactive Mini-Game
            </span>
            <h2 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.5rem)', fontWeight: 800, marginTop: '0.35rem' }}>
              Try the Classic <span className="font-serif-accent" style={{ color: '#fde047' }}>FLAMES</span> Compatibility
            </h2>
          </div>
          <FlamesGame
            theme={{
              glass: 'rgba(255,255,255,0.03)',
              glassBorder: 'rgba(255,255,255,0.09)',
              text: '#fafafa',
              inputBg: 'rgba(255,255,255,0.06)',
              inputText: '#fafafa',
              primary: '#818cf8',
            }}
          />
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '2rem',
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        color: '#71717a',
        fontSize: '0.85rem',
        position: 'relative',
        zIndex: 1
      }}>
        <Logo size={26} dark />
        <div>© {new Date().getFullYear()} KKDesign Studio. Crafted for unforgettable celebrations.</div>
      </footer>
    </div>
  );
};

export default Landing;
