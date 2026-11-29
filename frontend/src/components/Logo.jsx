const Logo = ({ size = 34, dark = false }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem', userSelect: 'none' }}>
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        flexShrink: 0,
        filter: dark
          ? 'drop-shadow(0 6px 18px rgba(129, 140, 248, 0.22))'
          : 'drop-shadow(0 6px 14px rgba(9, 9, 11, 0.16))'
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="l-noir" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#18181b" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
        <linearGradient id="l-prism" x1="24" y1="20" x2="104" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="l-aurora" x1="70" y1="20" x2="108" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="120" height="120" rx="32" fill="url(#l-noir)" />
      <rect x="5" y="5" width="118" height="118" rx="31" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
      <path d="M38 34V94" stroke="url(#l-prism)" strokeWidth="11" strokeLinecap="round" />
      <path d="M84 36L46 64L86 94" stroke="url(#l-prism)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M94 24L96.5 31.5L104 34L96.5 36.5L94 44L91.5 36.5L84 34L91.5 31.5Z" fill="url(#l-aurora)" />
    </svg>

    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem', lineHeight: 1 }}>
      <span style={{
        fontSize: `${Math.round(size * 0.56)}px`,
        fontWeight: 800,
        fontFamily: 'Bricolage Grotesque, sans-serif',
        letterSpacing: '-0.03em',
        color: dark ? '#fafafa' : '#09090b'
      }}>
        KKDesign
      </span>
      <span style={{
        fontSize: `${Math.round(size * 0.42)}px`,
        fontFamily: 'Instrument Serif, serif',
        fontStyle: 'italic',
        color: dark ? '#a1a1aa' : '#71717a'
      }}>
        studio
      </span>
    </div>
  </div>
);

export default Logo;
