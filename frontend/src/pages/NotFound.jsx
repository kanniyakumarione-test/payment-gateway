import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Gamepad2, X } from 'lucide-react';
import Logo from '../components/Logo';
import FlamesGame from '../components/FlamesGame';
import { applyPageSeo } from '../lib/seo';

const NotFound = () => {
  const [playGame, setPlayGame] = useState(false);

  useEffect(() => {
    applyPageSeo({
      title: 'Page Not Found | KKDesign Studio',
      description: 'The requested page could not be found.',
      path: '/404',
      noindex: true
    });
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#09090b',
      color: '#fafafa',
      padding: '2rem',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(circle at 50% 40%, rgba(99, 102, 241, 0.16), transparent 55%)',
        pointerEvents: 'none'
      }} />

      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45 }}
        style={{ position: 'relative', zIndex: 1 }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <Logo size={38} dark />
        </div>

        <h1 style={{
          fontSize: 'clamp(5rem, 15vw, 8.5rem)',
          fontWeight: 800,
          lineHeight: 0.95,
          marginBottom: '1rem',
          background: 'linear-gradient(135deg, #fde047 0%, #f472b6 50%, #818cf8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          404
        </h1>

        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          Page Not Found
        </h2>
        <p style={{ color: '#a1a1aa', fontSize: '1rem', margin: '0 auto 2.25rem', maxWidth: '400px' }}>
          The invitation or page you are looking for doesn’t exist or may have been moved.
        </p>

        <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.9rem 1.65rem',
              background: '#fafafa',
              color: '#09090b',
              borderRadius: '0.9rem',
              textDecoration: 'none',
              fontWeight: 700
            }}
          >
            <Home size={17} /> Back to Home
          </Link>

          <button
            onClick={() => setPlayGame(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.9rem 1.65rem',
              background: 'rgba(255,255,255,0.06)',
              color: '#fafafa',
              borderRadius: '0.9rem',
              border: '1px solid rgba(255,255,255,0.14)',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Gamepad2 size={17} color="#f472b6" /> Play FLAMES Game
          </button>
        </div>
      </motion.div>

      {playGame && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.78)',
          backdropFilter: 'blur(12px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflowY: 'auto',
          padding: '2rem 1rem'
        }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '900px',
            background: '#18181b',
            color: '#fafafa',
            borderRadius: '1.75rem',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.55)'
          }}>
            <button
              onClick={() => setPlayGame(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 100
              }}
            >
              <X size={18} color="#fafafa" />
            </button>

            <FlamesGame
              theme={{
                glass: 'rgba(255,255,255,0.04)',
                glassBorder: 'rgba(255,255,255,0.1)',
                text: '#fafafa',
                inputBg: 'rgba(255,255,255,0.08)',
                inputText: '#fafafa',
                primary: '#818cf8',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default NotFound;
