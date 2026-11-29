import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { useToast } from '../context/useToast';
import Logo from '../components/Logo';
import { applyPageSeo } from '../lib/seo';

const Login = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    applyPageSeo({
      title: 'Sign In | KKDesign Studio',
      description: 'Sign in to KKDesign Studio to create and manage your digital invitations.',
      path: '/login',
      noindex: true
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Welcome back to KKDesign Studio ✨');
      navigate('/dashboard');
    } catch {
      showToast('Login failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#09090b',
      color: '#fafafa',
      padding: '4.5rem 1.25rem 2rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 75% 20%, rgba(99, 102, 241, 0.22) 0%, transparent 45%),' +
          'radial-gradient(circle at 20% 80%, rgba(236, 72, 153, 0.16) 0%, transparent 45%)',
        pointerEvents: 'none'
      }} />

      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/')}
        style={{
          position: 'absolute',
          top: '1.75rem',
          left: '1.75rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(255, 255, 255, 0.06)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          padding: '0.55rem 1.1rem',
          borderRadius: '999px',
          color: '#e4e4e7',
          fontWeight: 600,
          fontSize: '0.85rem',
          cursor: 'pointer',
          zIndex: 10
        }}
      >
        <ArrowLeft size={15} /> Back to Home
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          background: 'rgba(24, 24, 27, 0.78)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '1.75rem',
          padding: '3rem 2.5rem',
          width: '100%',
          maxWidth: '430px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
          boxShadow: '0 30px 70px rgba(0, 0, 0, 0.55)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <Logo size={38} dark />
        </div>

        <h1 style={{
          fontSize: '2.15rem',
          fontWeight: 800,
          color: '#fafafa',
          marginBottom: '0.55rem'
        }}>
          Welcome <span className="font-serif-accent" style={{ color: '#f472b6' }}>back</span>
        </h1>

        <p style={{
          color: '#a1a1aa',
          fontSize: '0.925rem',
          lineHeight: 1.6,
          marginBottom: '2.25rem'
        }}>
          Sign in to your studio to design invitations, track RSVPs, and manage guest galleries.
        </p>

        <motion.button
          onClick={handleGoogleLogin}
          disabled={loading}
          whileHover={loading ? {} : { scale: 1.01 }}
          whileTap={loading ? {} : { scale: 0.99 }}
          style={{
            width: '100%',
            padding: '0.95rem 1.4rem',
            background: '#fafafa',
            color: '#09090b',
            border: 'none',
            borderRadius: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 10px 28px rgba(255, 255, 255, 0.12)'
          }}
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} color="#6366f1" />
          ) : (
            <>
              <img
                src="https://cdn.cdnlogo.com/logos/g/35/google-icon.svg"
                alt="Google"
                style={{ width: '18px', height: '18px' }}
              />
              Continue with Google
            </>
          )}
        </motion.button>

        <div style={{
          marginTop: '1.5rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          fontSize: '0.78rem',
          color: '#a1a1aa',
          fontWeight: 500
        }}>
          <ShieldCheck size={15} color="#34d399" />
          Protected by Firebase Auth
        </div>

        <div style={{
          marginTop: '2rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          color: '#71717a',
          fontSize: '0.82rem'
        }}>
          By signing in, you agree to our{' '}
          <button
            type="button"
            onClick={() => setShowTerms(true)}
            style={{
              background: 'none',
              border: 'none',
              color: '#a5b4fc',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontWeight: 600,
              fontSize: 'inherit'
            }}
          >
            Terms of Service
          </button>
          .
        </div>
      </motion.div>

      {showTerms && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.72)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            style={{
              background: '#18181b',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '1.5rem',
              padding: '2rem',
              maxWidth: '460px',
              width: '100%',
              color: '#fafafa'
            }}
          >
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.75rem' }}>Terms of Service</h2>
            <p style={{ color: '#a1a1aa', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              By using KKDesign Studio, you agree to host respectful event content and manage guest RSVPs and uploaded media responsibly. Google Sign-In is used solely to authenticate your host account.
            </p>
            <button
              onClick={() => setShowTerms(false)}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '0.85rem',
                border: 'none',
                background: '#fafafa',
                color: '#09090b',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Got it
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Login;
