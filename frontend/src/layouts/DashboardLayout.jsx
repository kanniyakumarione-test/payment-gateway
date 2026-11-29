import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusCircle, Settings, LogOut, User, LayoutDashboard, Send } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '../context/useToast';
import Logo from '../components/Logo';

const DashboardLayout = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const user = auth.currentUser;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    { icon: <LayoutDashboard size={18} />, label: 'Overview', path: '/dashboard' },
    { icon: <PlusCircle size={18} />, label: 'Create', path: '/dashboard/create' },
    { icon: <Send size={18} />, label: 'Invites', path: '/dashboard/my-invites' },
    { icon: <Settings size={18} />, label: 'Settings', path: '/dashboard/settings' },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      showToast('Signed out successfully');
      navigate('/login');
    } catch {
      showToast('Logout failed', 'error');
    }
  };

  if (isMobile) {
    return (
      <div style={{ minHeight: '100vh', background: '#f6f7f9', paddingBottom: '80px' }}>
        <header style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          padding: '0.85rem 1.25rem',
          borderBottom: '1px solid rgba(9, 9, 11, 0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <Logo size={28} />
          <button
            onClick={handleLogout}
            title="Sign Out"
            style={{
              color: '#e11d48',
              background: 'rgba(225, 29, 72, 0.08)',
              border: 'none',
              borderRadius: '0.65rem',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <LogOut size={17} />
          </button>
        </header>

        <main style={{ padding: '1.25rem' }}>
          <Outlet />
        </main>

        <nav style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#09090b',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          justifyContent: 'space-around',
          padding: '0.7rem 0.5rem',
          zIndex: 1000
        }}>
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.25rem',
                  textDecoration: 'none',
                  color: active ? '#818cf8' : '#71717a',
                  transition: '0.2s ease'
                }}
              >
                <motion.div whileTap={{ scale: 0.9 }}>{item.icon}</motion.div>
                <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f6f7f9' }}>
      <aside style={{
        width: '264px',
        background: '#09090b',
        color: '#fafafa',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '1.75rem 1.15rem',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        zIndex: 50,
        flexShrink: 0
      }}>
        <div style={{ marginBottom: '2.5rem', padding: '0 0.5rem' }}>
          <Logo size={32} dark />
        </div>

        <div style={{
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: '#71717a',
          padding: '0 0.85rem',
          marginBottom: '0.65rem'
        }}>
          Workspace
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.8rem 0.95rem',
                  borderRadius: '0.85rem',
                  textDecoration: 'none',
                  color: active ? '#fafafa' : '#a1a1aa',
                  background: active ? 'rgba(99, 102, 241, 0.18)' : 'transparent',
                  border: active ? '1px solid rgba(129, 140, 248, 0.3)' : '1px solid transparent',
                  fontWeight: active ? 600 : 500,
                  fontSize: '0.9rem',
                  transition: '0.18s ease'
                }}
              >
                <span style={{ color: active ? '#818cf8' : 'inherit', display: 'flex' }}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.15rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0 0.35rem',
            marginBottom: '0.95rem',
            overflow: 'hidden'
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <User size={16} color="#a5b4fc" />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fafafa', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.displayName || 'Host'}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#71717a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.7rem',
              width: '100%',
              padding: '0.75rem 0.95rem',
              borderRadius: '0.85rem',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              background: 'rgba(244, 63, 94, 0.08)',
              color: '#fda4af',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.84rem'
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ padding: '2.25rem 2.75rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
