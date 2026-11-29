import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, User, Phone, Loader2, ChevronRight, Layers, Lock, Camera } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { useToast } from '../context/useToast';
import Cropper from 'react-easy-crop';

const CreateEvent = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [mapMode, setMapMode] = useState('standard');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const venueMarker = useRef(null);
  const currentMarker = useRef(null);
  const tileLayer = useRef(null);

  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [pendingImageBlob, setPendingImageBlob] = useState(null);
  const [pendingImagePreview, setPendingImagePreview] = useState('');

  const [pendingSecondaryBlob, setPendingSecondaryBlob] = useState(null);
  const [pendingSecondaryPreview, setPendingSecondaryPreview] = useState('');
  const [croppingTarget, setCroppingTarget] = useState('hero');

  const [formData, setFormData] = useState({
    type: 'Wedding',
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    venue: '',
    host_name: '',
    contact_number: '',
    password: '',
    expiry_date: '',
    image_url: '',
    theme: 'classic'
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (window.L && mapRef.current && !leafletMap.current) {
      leafletMap.current = window.L.map(mapRef.current, { attributionControl: false }).setView([13.0827, 80.2707], 13);
      tileLayer.current = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(leafletMap.current);

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          if (!isMounted || !leafletMap.current) return;
          const { latitude, longitude } = position.coords;
          const latlng = [latitude, longitude];
          leafletMap.current.setView(latlng, 14);
          const blueIcon = new window.L.Icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
          });
          currentMarker.current = window.L.marker(latlng, { icon: blueIcon }).addTo(leafletMap.current).bindPopup('<b>You are here</b>').openPopup();
        });
      }

      leafletMap.current.on('click', async (e) => {
        const { lat, lng } = e.latlng;
        const redIcon = new window.L.Icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        });
        if (venueMarker.current) {
          venueMarker.current.setLatLng(e.latlng);
        } else {
          venueMarker.current = window.L.marker(e.latlng, { icon: redIcon }).addTo(leafletMap.current).bindPopup('<b>Venue Location</b>').openPopup();
        }
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          const label = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          setFormData(prev => ({ ...prev, venue: `${label} | @${lat},${lng}` }));
          showToast('Venue pinned on map');
        } catch (err) {
          console.error(err);
          setFormData(prev => ({ ...prev, venue: `${lat.toFixed(5)}, ${lng.toFixed(5)} | @${lat},${lng}` }));
          showToast('Venue pinned on map');
        }
      });
    }

    return () => {
      isMounted = false;
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
        venueMarker.current = null;
        currentMarker.current = null;
        tileLayer.current = null;
      }
    };
  }, [showToast]);

  const toggleMapMode = () => {
    if (!leafletMap.current || !tileLayer.current) return;
    leafletMap.current.removeLayer(tileLayer.current);
    if (mapMode === 'standard') {
      tileLayer.current = window.L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}').addTo(leafletMap.current);
      setMapMode('satellite');
      showToast('Satellite view enabled');
    } else {
      tileLayer.current = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(leafletMap.current);
      setMapMode('standard');
      showToast('Standard map view');
    }
  };

  const handleMyLocation = () => {
    if (currentMarker.current && leafletMap.current) {
      leafletMap.current.setView(currentMarker.current.getLatLng(), 16);
      showToast('Centered on your location');
    }
  };

  const handleImageSelect = (e, target = 'hero') => {
    const file = e.target.files[0];
    if (!file) return;
    setCroppingTarget(target);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setImageToCrop(reader.result);
    };
    e.target.value = '';
  };

  const createCropCanvas = (imageSrc, cropPixels) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = cropPixels.width;
        canvas.height = cropPixels.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(
          img,
          cropPixels.x,
          cropPixels.y,
          cropPixels.width,
          cropPixels.height,
          0,
          0,
          cropPixels.width,
          cropPixels.height
        );
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.6);
      };
      img.onerror = (err) => reject(err);
    });
  };

  const handleSaveCrop = async () => {
    if (!imageToCrop || !croppedAreaPixels) return;
    try {
      const blob = await createCropCanvas(imageToCrop, croppedAreaPixels);
      if (croppingTarget === 'hero') {
        if (pendingImagePreview) URL.revokeObjectURL(pendingImagePreview);
        setPendingImageBlob(blob);
        setPendingImagePreview(URL.createObjectURL(blob));
      } else {
        if (pendingSecondaryPreview) URL.revokeObjectURL(pendingSecondaryPreview);
        setPendingSecondaryBlob(blob);
        setPendingSecondaryPreview(URL.createObjectURL(blob));
      }
      setImageToCrop(null);
    } catch {
      showToast('Crop failed', 'error');
    }
  };

  const uploadToCloudinary = async (blob) => {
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
      throw new Error('Cloudinary is not configured: replace placeholder VITE_CLOUDINARY_* values in frontend/.env and restart the dev server.');
    }

    const data = new FormData();
    data.append('file', blob, 'hero_image.jpg');
    data.append('upload_preset', UPLOAD_PRESET);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: data
    });

    const result = await res.json();
    if (res.ok && result.secure_url) return result.secure_url;
    throw new Error(result.error?.message || 'Image upload failed');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Please login');

      let finalImageUrl = formData.image_url;
      let secondaryImageUrl = '';

      if (pendingImageBlob) {
        showToast('Uploading hero image...');
        finalImageUrl = await uploadToCloudinary(pendingImageBlob);
      }

      if (pendingSecondaryBlob) {
        showToast('Uploading portrait...');
        secondaryImageUrl = await uploadToCloudinary(pendingSecondaryBlob);
      }

      let finalDescription = formData.description;
      if (secondaryImageUrl) {
        finalDescription += ` ||event_profile_image:${secondaryImageUrl}`;
      }

      showToast('Publishing invitation...');
      const { error } = await supabase.from('events').insert([{
        ...formData,
        expiry_date: formData.expiry_date || null,
        image_url: finalImageUrl,
        description: finalDescription,
        user_id: user.uid
      }]);
      if (error) throw error;
      showToast('Invitation published ✨');
      navigate('/dashboard/my-invites');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = { fontWeight: 600, fontSize: '0.82rem', color: '#3f3f46' };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6366f1', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Invitation Builder
        </span>
        <h1 style={{ fontSize: isMobile ? '1.85rem' : '2.25rem', fontWeight: 800, color: '#09090b', marginTop: '0.15rem' }}>
          Create Invitation
        </h1>
        <p style={{ color: '#71717a', fontSize: '0.925rem' }}>Configure your event details, imagery, theme, and interactive venue pin.</p>
      </div>

      <div className="studio-card" style={{ padding: isMobile ? '1.35rem' : '2.25rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Occasion Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="studio-input"
                style={{ fontWeight: 600 }}
              >
                <option value="Wedding">Wedding</option>
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="House Warming">House Warming</option>
                <option value="Party">Party / Gala</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Design Theme</label>
              <select
                value={formData.theme}
                onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                className="studio-input"
                style={{ fontWeight: 600 }}
              >
                <option value="classic">Classic Ivory &amp; Gold</option>
                <option value="midnight">Midnight Obsidian</option>
                <option value="floral">Blooming Rose &amp; Gold</option>
                <option value="minimal">Minimalist Editorial</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <label style={labelStyle}>Event Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Aarav & Meera's Wedding"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="studio-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Hero Cover Image (Optional)</label>
              <div style={{ padding: '1.5rem', background: '#f6f7f9', borderRadius: '1rem', border: '1px dashed rgba(9, 9, 11, 0.2)', textAlign: 'center', position: 'relative', minHeight: '168px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {pendingImagePreview ? (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img src={pendingImagePreview} alt="Preview" style={{ height: '170px', width: 'auto', objectFit: 'contain', borderRadius: '0.75rem' }} />
                    <button type="button" onClick={() => { URL.revokeObjectURL(pendingImagePreview); setPendingImagePreview(''); setPendingImageBlob(null); }} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e11d48', color: 'white', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                  </div>
                ) : (
                  <>
                    <input type="file" accept="image/*" onChange={handleImageSelect} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 2 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: '#71717a' }}>
                      <Camera size={23} color="#6366f1" />
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Upload &amp; crop hero cover</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>
                {formData.type === 'Birthday' && 'Birthday Star Portrait (Optional)'}
                {formData.type === 'Anniversary' && 'Couple Portrait (Optional)'}
                {formData.type === 'Wedding' && 'Bride & Groom Portrait (Optional)'}
                {formData.type === 'House Warming' && 'Residence Showcase Photo (Optional)'}
                {formData.type === 'Party' && 'Host / Highlight Portrait (Optional)'}
              </label>
              <div style={{ padding: '1.5rem', background: '#f6f7f9', borderRadius: '1rem', border: '1px dashed rgba(9, 9, 11, 0.2)', textAlign: 'center', position: 'relative', minHeight: '168px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {pendingSecondaryPreview ? (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img src={pendingSecondaryPreview} alt="Secondary Preview" style={{ height: '135px', width: '135px', objectFit: 'cover', borderRadius: '50%', border: '3px solid #6366f1' }} />
                    <button type="button" onClick={() => { URL.revokeObjectURL(pendingSecondaryPreview); setPendingSecondaryPreview(''); setPendingSecondaryBlob(null); }} style={{ position: 'absolute', top: '4px', right: '4px', background: '#e11d48', color: 'white', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                  </div>
                ) : (
                  <>
                    <input type="file" accept="image/*" onChange={(e) => handleImageSelect(e, 'secondary')} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 2 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: '#71717a' }}>
                      <User size={23} color="#ec4899" />
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Upload &amp; crop circular portrait</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Event Date</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                <input type="date" required value={formData.event_date} onChange={(e) => setFormData({ ...formData, event_date: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Start Time</label>
              <div style={{ position: 'relative' }}>
                <Clock size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                <input type="time" required value={formData.event_time} onChange={(e) => setFormData({ ...formData, event_time: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={labelStyle}>Venue Location (Click map to pin)</label>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button type="button" onClick={handleMyLocation} style={{ padding: '0.35rem 0.75rem', background: '#f6f7f9', border: '1px solid rgba(9,9,11,0.1)', borderRadius: '0.6rem', color: '#10b981', cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem' }}>
                  My Location
                </button>
                <button type="button" onClick={toggleMapMode} style={{ padding: '0.35rem 0.75rem', background: '#f6f7f9', border: '1px solid rgba(9,9,11,0.1)', borderRadius: '0.6rem', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                  <Layers size={13} /> {mapMode === 'standard' ? 'Satellite' : 'Standard'}
                </button>
              </div>
            </div>

            <div ref={mapRef} style={{ height: '240px', width: '100%', borderRadius: '1rem', border: '1px solid rgba(9,9,11,0.1)', overflow: 'hidden', zIndex: 1 }} />
            <div style={{ position: 'relative' }}>
              <MapPin size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
              <input type="text" required placeholder="Pin the map or type venue address" value={formData.venue} onChange={(e) => setFormData({ ...formData, venue: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Host Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                <input type="text" required placeholder="Host Name" value={formData.host_name} onChange={(e) => setFormData({ ...formData, host_name: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Contact Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                <input type="text" required placeholder="Contact Number" value={formData.contact_number} onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1.25rem', padding: '1.15rem', background: '#f6f7f9', borderRadius: '1rem', border: '1px dashed rgba(9,9,11,0.14)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Access Password <span style={{ color: '#71717a', fontWeight: 500 }}>(Optional)</span></label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                <input type="text" placeholder="Leave blank for public" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <label style={labelStyle}>Link Expiry Date <span style={{ color: '#71717a', fontWeight: 500 }}>(Optional)</span></label>
              <div style={{ position: 'relative' }}>
                <Calendar size={15} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                <input type="date" value={formData.expiry_date} onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })} className="studio-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <label style={labelStyle}>Invitation Message</label>
            <textarea placeholder="Share a warm note or dress code for your guests..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="studio-input" style={{ minHeight: '105px', resize: 'vertical' }} />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="studio-btn-dark"
            style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.55rem', fontSize: '0.95rem' }}
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <>Publish Invitation <ChevronRight size={17} /></>}
          </button>
        </form>
      </div>

      {imageToCrop && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(9, 9, 11, 0.92)', zIndex: 9999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Cropper
              image={imageToCrop}
              crop={crop}
              zoom={zoom}
              aspect={croppingTarget === 'hero' ? 9 / 16 : 1 / 1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(croppedArea, areaPixels) => setCroppedAreaPixels(areaPixels)}
            />
          </div>
          <div style={{ padding: '1.5rem', background: '#09090b', display: 'flex', gap: '0.85rem', justifyContent: 'center' }}>
            <button onClick={() => setImageToCrop(null)} style={{ padding: '0.8rem 1.65rem', background: '#27272a', color: '#fafafa', borderRadius: '0.85rem', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleSaveCrop} style={{ padding: '0.8rem 1.65rem', background: '#6366f1', color: '#ffffff', borderRadius: '0.85rem', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Crop &amp; Save</button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CreateEvent;
