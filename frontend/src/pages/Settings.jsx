import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, ShieldCheck, Save, Loader2 } from 'lucide-react';
import { useToast } from '../context/useToast';
import { auth } from '../lib/firebase';
import { updateProfile } from 'firebase/auth';

const Settings = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const user = auth.currentUser;

  const [profileData, setProfileData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (user) {
        await updateProfile(user, { displayName: profileData.displayName });
        showToast('Profile updated ✨');
      }
    } catch {
      showToast('Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6366f1', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Account
        </span>
        <h1 style={{ fontSize: '2.15rem', fontWeight: 800, color: '#09090b', marginTop: '0.15rem' }}>Settings</h1>
        <p style={{ color: '#71717a', fontSize: '0.925rem' }}>Manage your KKDesign Studio profile.</p>
      </div>

      <div className="studio-card" style={{ padding: '2rem', maxWidth: '560px' }}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#3f3f46' }}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
              <input
                type="text"
                value={profileData.displayName}
                onChange={(e) => setProfileData({ ...profileData, displayName: e.target.value })}
                className="studio-input"
                style={{ paddingLeft: '2.75rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#3f3f46' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
              <input
                type="email"
                disabled
                value={profileData.email}
                className="studio-input"
                style={{ paddingLeft: '2.75rem', background: '#f4f4f5', color: '#71717a' }}
              />
            </div>
            <p style={{ fontSize: '0.75rem', color: '#71717a' }}>Managed by your Google account.</p>
          </div>

          <div style={{
            padding: '1rem 1.15rem',
            background: 'rgba(16, 185, 129, 0.08)',
            borderRadius: '0.9rem',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            display: 'flex',
            gap: '0.85rem',
            alignItems: 'center'
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              background: '#ffffff',
              color: '#10b981',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <ShieldCheck size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#065f46' }}>Verified Host Account</div>
              <div style={{ fontSize: '0.78rem', color: '#047857' }}>Your KKDesign Studio account is active.</div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="studio-btn-dark"
            style={{
              width: '100%',
              padding: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
              marginTop: '0.35rem'
            }}
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <><Save size={17} /> Save Changes</>}
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default Settings;
