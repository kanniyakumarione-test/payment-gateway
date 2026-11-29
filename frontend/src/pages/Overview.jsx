import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Users, ChevronRight, Plus, Heart, MapPin, BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Overview = () => {
  const [stats, setStats] = useState({ total: 0, upcoming: 0, totalGuests: 0 });
  const [recentEvents, setRecentEvents] = useState([]);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);

    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const { data: events } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.uid)
        .order('created_at', { ascending: false });

      if (events && events.length > 0) {
        const eventIds = events.map(e => e.id);
        const { data: rsvps } = await supabase.from('rsvps').select('*').in('event_id', eventIds);

        let totalGuests = 0;
        const chartData = [];
        const typeCount = {};

        events.forEach(event => {
          typeCount[event.type] = (typeCount[event.type] || 0) + 1;
          const eventRsvps = rsvps?.filter(r => r.event_id === event.id && r.status === 'attending') || [];
          const eventGuestCount = eventRsvps.reduce((acc, curr) => acc + (Number(curr.guest_count) || 0), 0);
          totalGuests += eventGuestCount;

          chartData.push({
            name: event.title.length > 10 ? `${event.title.substring(0, 10)}...` : event.title,
            guests: eventGuestCount
          });
        });

        const formattedPieData = Object.keys(typeCount).map(key => ({ name: key, value: typeCount[key] }));

        setStats({
          total: events.length,
          upcoming: events.filter(e => new Date(e.event_date) >= new Date()).length,
          totalGuests
        });
        setRecentEvents(events.slice(0, 3));
        setAnalyticsData(chartData.slice(0, 5));
        setPieData(formattedPieData);
      }
    };
    fetchData();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: isMobile ? 'stretch' : 'center',
        flexDirection: isMobile ? 'column' : 'row',
        gap: '1.25rem'
      }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6366f1', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Studio Dashboard
          </span>
          <h1 style={{ fontSize: isMobile ? '1.85rem' : '2.35rem', fontWeight: 800, color: '#09090b', marginTop: '0.15rem' }}>
            Welcome back, {auth.currentUser?.displayName?.split(' ')[0] || 'Host'}
          </h1>
          <p style={{ color: '#71717a', fontSize: '0.925rem' }}>Track your invitations, guest counts, and upcoming celebrations.</p>
        </div>
        <Link
          to="/dashboard/create"
          className="studio-btn-dark"
          style={{
            textDecoration: 'none',
            padding: '0.85rem 1.5rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.55rem',
            justifyContent: 'center',
            fontSize: '0.9rem'
          }}
        >
          <Plus size={17} /> New Invitation
        </Link>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.75rem' }}>
        {[
          { label: 'Total Invitations', value: stats.total, icon: <BarChart2 size={19} />, color: '#6366f1' },
          { label: 'Upcoming Events', value: stats.upcoming, icon: <Calendar size={19} />, color: '#10b981' },
          { label: 'Confirmed Guests', value: stats.totalGuests, icon: <Users size={19} />, color: '#ec4899' }
        ].map((stat, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -3 }}
            className="studio-card"
            style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.15rem' }}
          >
            <div style={{
              width: '48px',
              height: '48px',
              background: `${stat.color}14`,
              color: stat.color,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              {stat.icon}
            </div>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Bricolage Grotesque, sans-serif', color: '#09090b', lineHeight: 1 }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#71717a', fontWeight: 500, marginTop: '0.35rem' }}>
                {stat.label}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
        <div className="studio-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={18} color="#6366f1" /> Guest Attendance
          </h3>
          {analyticsData.length > 0 ? (
            <div style={{ height: '270px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                  <Tooltip cursor={{ fill: '#f4f4f5' }} contentStyle={{ borderRadius: '0.85rem', border: '1px solid rgba(9,9,11,0.08)', boxShadow: '0 10px 25px rgba(9,9,11,0.08)' }} />
                  <Bar dataKey="guests" fill="#6366f1" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ height: '270px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa', fontSize: '0.9rem' }}>
              No attendance data yet.
            </div>
          )}
        </div>

        <div className="studio-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieChartIcon size={18} color="#ec4899" /> Event Types
          </h3>
          {pieData.length > 0 ? (
            <div style={{ height: '270px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ flex: 1 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={74} paddingAngle={4} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '0.85rem', border: '1px solid rgba(9,9,11,0.08)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
                {pieData.map((entry, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 600, color: '#71717a' }}>
                    <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: COLORS[index % COLORS.length] }} />
                    {entry.name} ({entry.value})
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ height: '270px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa', fontSize: '0.9rem' }}>
              No events yet.
            </div>
          )}
        </div>
      </div>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            Recent Invitations <ChevronRight size={17} color="#6366f1" />
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '1rem' }}>
          {recentEvents.length > 0 ? recentEvents.map((event) => (
            <Link key={event.id} to={`/invite/${event.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <motion.div whileHover={{ y: -3 }} className="studio-card" style={{ overflow: 'hidden' }}>
                <div style={{
                  height: '104px',
                  background: 'linear-gradient(135deg, #09090b 0%, #312e81 60%, #831843 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Heart size={34} color="rgba(255,255,255,0.85)" strokeWidth={1.5} />
                </div>
                <div style={{ padding: '1.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.85rem' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#09090b' }}>{event.title}</h3>
                    <span style={{ padding: '0.22rem 0.65rem', background: '#f4f4f5', color: '#52525b', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {event.type}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.84rem', color: '#71717a' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Calendar size={14} color="#6366f1" /> {new Date(event.event_date).toLocaleDateString()}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <MapPin size={14} color="#ec4899" /> {(event.venue || 'Venue TBA').substring(0, 32)}{event.venue && event.venue.length > 32 ? '...' : ''}
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          )) : (
            <div className="studio-card" style={{ gridColumn: '1 / -1', padding: '3.25rem 2rem', textAlign: 'center', borderStyle: 'dashed' }}>
              <p style={{ color: '#71717a', marginBottom: '1rem' }}>No invitations created yet.</p>
              <Link to="/dashboard/create" style={{ color: '#6366f1', fontWeight: 700, textDecoration: 'none' }}>Create Your First Invitation →</Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Overview;
