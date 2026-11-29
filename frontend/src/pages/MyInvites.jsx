import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Heart, Gift, Eye, Share2, Trash2, Calendar,
  MapPin, Loader2, Plus, QrCode, Image, Pencil, Copy,
  MessageCircle, Download
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { useToast } from '../context/useToast';
import { useNavigate } from 'react-router-dom';

const MyInvites = () => {
  const [loading, setLoading] = useState(true);
  const [invites, setInvites] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeQrCode, setActiveQrCode] = useState(null);
  const [activeRsvpEvent, setActiveRsvpEvent] = useState(null);
  const [rsvpList, setRsvpList] = useState([]);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [activeModerationEvent, setActiveModerationEvent] = useState(null);
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [loadingModeration, setLoadingModeration] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const qrWrapperRef = useRef(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadInvites = async () => {
      const user = auth.currentUser;
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .eq('user_id', user.uid)
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (active) setInvites(data || []);
      } catch {
        if (active) showToast('Failed to load invitations', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInvites();
    return () => {
      active = false;
    };
  }, [showToast]);

  const fetchRsvps = async (invite) => {
    setActiveRsvpEvent(invite);
    setLoadingRsvps(true);
    try {
      const { data, error } = await supabase
        .from('rsvps')
        .select('*')
        .eq('event_id', invite.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setRsvpList(data || []);
    } catch {
      showToast('Failed to fetch RSVPs', 'error');
    } finally {
      setLoadingRsvps(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    const user = auth.currentUser;
    if (!user) return;
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', deleteTargetId)
        .eq('user_id', user.uid);
      if (error) throw error;
      setInvites(prev => prev.filter(invite => invite.id !== deleteTargetId));
      showToast('Invitation deleted');
      setDeleteTargetId(null);
    } catch {
      showToast('Delete failed', 'error');
      setDeleteTargetId(null);
    }
  };

  const fetchPendingPhotos = async (invite) => {
    setActiveModerationEvent(invite);
    setLoadingModeration(true);
    try {
      const { data, error } = await supabase
        .from('event_photos')
        .select('*')
        .eq('event_id', invite.id)
        .eq('approved', false)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPendingPhotos(data || []);
    } catch {
      showToast('Failed to fetch pending photos', 'error');
    } finally {
      setLoadingModeration(false);
    }
  };

  const approvePhoto = async (photoId) => {
    try {
      const { error } = await supabase
        .from('event_photos')
        .update({ approved: true })
        .eq('id', photoId);
      if (error) throw error;
      setPendingPhotos(prev => prev.filter(photo => photo.id !== photoId));
      showToast('Photo approved');
    } catch {
      showToast('Approve failed', 'error');
    }
  };

  const rejectPhoto = async (photoId) => {
    try {
      const { error } = await supabase
        .from('event_photos')
        .delete()
        .eq('id', photoId);
      if (error) throw error;
      setPendingPhotos(prev => prev.filter(photo => photo.id !== photoId));
      showToast('Photo rejected');
    } catch {
      showToast('Reject failed', 'error');
    }
  };

  const handleDuplicate = async (invite) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('events')
        .insert([{
          type: invite.type,
          title: `${invite.title} (Copy)`,
          description: invite.description,
          event_date: invite.event_date,
          event_time: invite.event_time,
          venue: invite.venue,
          host_name: invite.host_name,
          contact_number: invite.contact_number,
          password: invite.password || '',
          expiry_date: invite.expiry_date || null,
          image_url: invite.image_url || '',
          theme: invite.theme || 'classic',
          user_id: user.uid
        }])
        .select()
        .single();
      if (error) throw error;
      if (data) setInvites(prev => [data, ...prev]);
      showToast('Invitation duplicated');
    } catch {
      showToast('Failed to duplicate invitation', 'error');
    }
  };

  const handleWhatsAppShare = (invite) => {
    const inviteUrl = `${window.location.origin}/invite/${invite.id}`;
    const dateStr = invite.event_date ? new Date(invite.event_date).toLocaleDateString(undefined, { dateStyle: 'long' }) : '';
    const venueStr = (invite.venue || '').split(' | @')[0];
    const message = [
      `You're invited to ${invite.title}!`,
      dateStr ? `Date: ${dateStr}` : '',
      venueStr ? `Venue: ${venueStr}` : '',
      `View details & RSVP: ${inviteUrl}`
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const handleExportCsv = () => {
    if (!activeRsvpEvent || rsvpList.length === 0) return;
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Guest Name', 'Status', 'Party Size', 'Dietary Notes', 'Message', 'Submitted At'];
    const rows = rsvpList.map(r => [
      escapeCsv(r.guest_name),
      escapeCsv(r.status),
      escapeCsv(r.guest_count),
      escapeCsv(r.dietary_restrictions || 'None'),
      escapeCsv(r.guest_message || ''),
      escapeCsv(new Date(r.created_at).toLocaleString())
    ].join(','));
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RSVPs_${(activeRsvpEvent.title || 'event').replace(/[^a-z0-9]/gi, '_')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Guest list exported as CSV');
  };

  const filteredInvites = invites.filter(invite =>
    (invite.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (invite.type || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const actionBtnStyle = {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: '#f6f7f9',
    border: '1px solid rgba(9, 9, 11, 0.08)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6366f1', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Collection
          </span>
          <h1 style={{ fontSize: '2.15rem', fontWeight: 800, color: '#09090b', marginTop: '0.15rem' }}>My Invitations</h1>
          <p style={{ color: '#71717a', fontSize: '0.925rem' }}>Manage links, QR codes, guest RSVPs, and photo walls.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/create')}
          className="studio-btn-dark"
          style={{ padding: '0.85rem 1.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}
        >
          <Plus size={17} /> New Invite
        </button>
      </div>

      <div className="studio-card" style={{ padding: '0.8rem 1.1rem', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
        <Search size={17} color="#71717a" />
        <input
          type="text"
          placeholder="Search invitations by title or occasion..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%', border: 'none', outline: 'none', fontWeight: 500, fontSize: '0.925rem', background: 'transparent', color: '#09090b' }}
        />
      </div>

      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center' }}>
          <Loader2 className="animate-spin" size={38} color="#6366f1" style={{ margin: '0 auto' }} />
        </div>
      ) : filteredInvites.length === 0 ? (
        <div className="studio-card" style={{ textAlign: 'center', padding: '4.5rem 2rem', borderStyle: 'dashed' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.45rem' }}>No Invitations Found</h3>
          <p style={{ color: '#71717a', marginBottom: '1.5rem' }}>Create your first digital suite to start collecting RSVPs.</p>
          <button onClick={() => navigate('/dashboard/create')} className="studio-btn-dark" style={{ padding: '0.85rem 1.6rem' }}>
            Create First Invite
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 310px), 1fr))', gap: '1rem' }}>
          {filteredInvites.map((invite) => (
            <motion.div
              key={invite.id}
              whileHover={{ y: -3 }}
              className="studio-card"
              style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.15rem', gap: '0.75rem' }}>
                  <div style={{
                    width: '46px',
                    height: '46px',
                    background: invite.type === 'Wedding' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                    color: invite.type === 'Wedding' ? '#ec4899' : '#6366f1',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {invite.type === 'Wedding' ? <Heart size={21} /> : <Gift size={21} />}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '0.38rem' }}>
                    <button onClick={() => window.open(`/invite/${invite.id}`, '_blank')} title="Preview" style={{ ...actionBtnStyle, color: '#52525b' }}><Eye size={16} /></button>
                    <button onClick={() => navigate(`/dashboard/edit/${invite.id}`)} title="Edit Invite" style={{ ...actionBtnStyle, color: '#6366f1' }}><Pencil size={15} /></button>
                    <button onClick={() => handleDuplicate(invite)} title="Duplicate Invite" style={{ ...actionBtnStyle, color: '#8b5cf6' }}><Copy size={15} /></button>
                    <button onClick={() => fetchRsvps(invite)} title="View RSVPs" style={{ ...actionBtnStyle, color: '#ec4899' }}><Heart size={16} /></button>
                    <button onClick={() => fetchPendingPhotos(invite)} title="Moderate Photos" style={{ ...actionBtnStyle, color: '#10b981' }}><Image size={16} /></button>
                    <button onClick={() => handleWhatsAppShare(invite)} title="Share via WhatsApp" style={{ ...actionBtnStyle, color: '#16a34a' }}><MessageCircle size={16} /></button>
                    <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/invite/${invite.id}`); showToast('Link copied to clipboard'); }} title="Copy Link" style={{ ...actionBtnStyle, color: '#52525b' }}><Share2 size={16} /></button>
                    <button onClick={() => setActiveQrCode(invite)} title="QR Code" style={{ ...actionBtnStyle, color: '#09090b' }}><QrCode size={16} /></button>
                    <button onClick={() => setDeleteTargetId(invite.id)} title="Delete" style={{ ...actionBtnStyle, background: 'rgba(244, 63, 94, 0.08)', borderColor: 'rgba(244, 63, 94, 0.18)', color: '#e11d48' }}><Trash2 size={16} /></button>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.65rem', color: '#09090b' }}>{invite.title}</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.15rem', color: '#71717a', fontSize: '0.84rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={14} color="#6366f1" /> {new Date(invite.event_date).toLocaleDateString(undefined, { dateStyle: 'long' })}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={14} color="#ec4899" /> {(invite.venue || 'Venue TBA').slice(0, 40)}{invite.venue && invite.venue.length > 40 ? '...' : ''}
                  </div>
                </div>
              </div>

              <div style={{ padding: '0.7rem 0.95rem', background: '#f6f7f9', borderRadius: '0.85rem', border: '1px solid rgba(9,9,11,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{invite.type}</span>
                <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#10b981' }}>● Live</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {activeQrCode && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,19,18,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="studio-card" style={{ padding: '2.5rem', textAlign: 'center', maxWidth: '400px', width: '100%', position: 'relative' }}>
            <button onClick={() => setActiveQrCode(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#78716c' }}>×</button>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Printable QR Code</h2>
            <p style={{ color: '#6b655e', fontSize: '0.875rem', marginBottom: '1.75rem' }}>Guests can scan to open the invitation directly.</p>

            <div ref={qrWrapperRef} style={{ padding: '1.25rem', background: '#faf8f5', borderRadius: '1.25rem', border: '1px dashed rgba(20,19,18,0.2)', display: 'inline-block', marginBottom: '1.75rem' }}>
              <QRCodeCanvas
                value={`${window.location.origin}/invite/${activeQrCode.id}`}
                size={240}
                bgColor="#ffffff"
                fgColor="#141312"
                level="H"
                includeMargin={true}
                style={{ width: '190px', height: '190px', borderRadius: '0.5rem' }}
              />
            </div>

            <button
              onClick={() => {
                const canvas = qrWrapperRef.current?.querySelector('canvas');
                if (!canvas) return;
                const link = document.createElement('a');
                link.href = canvas.toDataURL('image/png');
                link.download = `QR_${(activeQrCode.title || 'invite').replace(/[^a-z0-9]/gi, '_')}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="studio-btn-dark"
              style={{ width: '100%', padding: '0.95rem' }}
            >
              Download PNG QR
            </button>
          </motion.div>
        </div>
      )}

      {activeRsvpEvent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,19,18,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="studio-card" style={{ padding: '2.25rem', maxWidth: '600px', width: '100%', position: 'relative', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <button onClick={() => setActiveRsvpEvent(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#78716c' }}>×</button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem', paddingRight: '2rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>Guest List: {activeRsvpEvent.title}</h2>
              {rsvpList.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="studio-btn-light"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Download size={14} /> Export CSV
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(15, 118, 110, 0.08)', borderRadius: '1rem', flex: 1 }}>
                <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: '#0f766e' }}>
                  {rsvpList.filter(r => r.status === 'attending').reduce((acc, curr) => acc + (Number(curr.guest_count) || 0), 0)}
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Attending</div>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(159, 18, 57, 0.08)', borderRadius: '1rem', flex: 1 }}>
                <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: '#9f1239' }}>
                  {rsvpList.filter(r => r.status === 'declined').reduce((acc, curr) => acc + (Number(curr.guest_count) || 0), 0)}
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9f1239', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Declined</div>
              </div>
            </div>

            <div style={{ overflowY: 'auto', flex: 1, paddingRight: '0.25rem' }}>
              {loadingRsvps ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" size={32} color="#b8860b" style={{ margin: '0 auto' }} /></div>
              ) : rsvpList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#78716c' }}>No RSVPs received yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {rsvpList.map(rsvp => (
                    <div key={rsvp.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem', background: '#faf8f5', borderRadius: '1rem', border: '1px solid rgba(20,19,18,0.07)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <div>
                          <div style={{ fontWeight: 700, color: '#141312' }}>{rsvp.guest_name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#78716c', marginTop: '0.15rem' }}>{new Date(rsvp.created_at).toLocaleDateString()}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ padding: '0.25rem 0.65rem', background: '#ffffff', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, border: '1px solid rgba(20,19,18,0.08)' }}>
                            {rsvp.guest_count} {rsvp.guest_count === 1 ? 'Guest' : 'Guests'}
                          </span>
                          <span style={{ padding: '0.25rem 0.65rem', background: rsvp.status === 'attending' ? 'rgba(15, 118, 110, 0.12)' : 'rgba(159, 18, 57, 0.12)', color: rsvp.status === 'attending' ? '#0f766e' : '#9f1239', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
                            {rsvp.status}
                          </span>
                        </div>
                      </div>

                      {((rsvp.dietary_restrictions && rsvp.dietary_restrictions !== 'None') || rsvp.guest_message) && (
                        <div style={{ paddingTop: '0.65rem', borderTop: '1px dashed rgba(20,19,18,0.1)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                          {rsvp.dietary_restrictions && rsvp.dietary_restrictions !== 'None' && (
                            <div style={{ fontSize: '0.85rem', color: '#57534e' }}>
                              <strong>Dietary:</strong> {rsvp.dietary_restrictions}
                            </div>
                          )}
                          {rsvp.guest_message && (
                            <div style={{ fontSize: '0.85rem', color: '#57534e', fontStyle: 'italic', background: '#ffffff', padding: '0.65rem 0.85rem', borderRadius: '0.6rem', border: '1px solid rgba(20,19,18,0.06)' }}>
                              "{rsvp.guest_message}"
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {activeModerationEvent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,19,18,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="studio-card" style={{ padding: '2.25rem', maxWidth: '780px', width: '100%', position: 'relative', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <button onClick={() => setActiveModerationEvent(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#78716c' }}>×</button>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 700, marginBottom: '0.35rem', paddingRight: '2rem' }}>Photo Moderation: {activeModerationEvent.title}</h2>
            <p style={{ color: '#6b655e', fontSize: '0.875rem', marginBottom: '1.25rem' }}>Approve guest photos to publish them to the event memory wall.</p>

            <div style={{ overflowY: 'auto', flex: 1 }}>
              {loadingModeration ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" size={32} color="#b8860b" style={{ margin: '0 auto' }} /></div>
              ) : pendingPhotos.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#78716c' }}>No pending photos.</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1rem' }}>
                  {pendingPhotos.map((photo) => (
                    <div key={photo.id} style={{ border: '1px solid rgba(20,19,18,0.1)', borderRadius: '1rem', overflow: 'hidden', background: '#faf8f5' }}>
                      <img src={photo.image_url} alt="Pending guest upload" style={{ width: '100%', height: '175px', objectFit: 'cover' }} />
                      <div style={{ padding: '0.85rem' }}>
                        <div style={{ fontSize: '0.78rem', color: '#6b655e', marginBottom: '0.75rem' }}>
                          By <strong>{photo.uploaded_by_name || 'Guest'}</strong>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => approvePhoto(photo.id)} style={{ flex: 1, padding: '0.5rem', background: '#0f766e', color: 'white', border: 'none', borderRadius: '0.65rem', fontWeight: 700, cursor: 'pointer' }}>Approve</button>
                          <button onClick={() => rejectPhoto(photo.id)} style={{ flex: 1, padding: '0.5rem', background: '#9f1239', color: 'white', border: 'none', borderRadius: '0.65rem', fontWeight: 700, cursor: 'pointer' }}>Reject</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {deleteTargetId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,19,18,0.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '1rem' }}>
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="studio-card" style={{ padding: '2.25rem', textAlign: 'center', maxWidth: '400px', width: '100%' }}>
            <div style={{ width: '56px', height: '56px', background: 'rgba(159, 18, 57, 0.1)', color: '#9f1239', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Trash2 size={26} />
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Delete Invitation?</h2>
            <p style={{ color: '#6b655e', fontSize: '0.875rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
              This permanently removes the invitation link, guest RSVPs, and access to the event page.
            </p>
            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <button onClick={() => setDeleteTargetId(null)} style={{ flex: 1, padding: '0.85rem', background: '#f3efe8', color: '#141312', border: 'none', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button onClick={confirmDelete} style={{ flex: 1, padding: '0.85rem', background: '#9f1239', color: 'white', border: 'none', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default MyInvites;
