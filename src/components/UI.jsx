export function StarRating({ value = 0, small = false }) {
  const full = Math.floor(value)
  const half = value - full >= 0.5
  return (
    <span className={`stars ${small ? 'stars--sm' : ''}`} aria-label={`${value} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className="star" aria-hidden="true">
          <defs>
            <linearGradient id={`g${i}-${value}-${small}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset={i < full ? '100%' : i === full && half ? '50%' : '0%'} stopColor="#FFD700" />
              <stop offset={i < full ? '100%' : i === full && half ? '50%' : '0%'} stopColor="#4a3a63" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#g${i}-${value}-${small})`}
            d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5 6.2 20.5l1.1-6.5-4.7-4.6 6.5-.95z"
          />
        </svg>
      ))}
    </span>
  )
}

export function PlatformBadge({ platform }) {
  const colors = {
    Myntra: '#ff3f6c',
    Ajio: '#3b82f6',
    Nykaa: '#e80071',
    Amazon: '#ff9900',
    'Local Store': '#a78bfa',
    Suta: '#c2410c',
    Nicobar: '#0f766e',
    Rustorange: '#b45309',
    Turm: '#1d4ed8',
    Veirdo: '#7c3aed',
    'Mini Klub': '#db2777',
    SuperBottoms: '#059669',
    Mokobara: '#334155',
    FabIndia: '#9d174d',
    W: '#be123c',
    Only: '#7e22ce',
    'Kalki Fashion': '#a16207',
    Peachmode: '#be185d',
    'The Indian Ethnic Co': '#0e7490',
    Blackberrys: '#1e293b',
    'Jack & Jones': '#1f2937',
    'The Bear House': '#78350f',
    Wrogn: '#b91c1c',
    Tistabene: '#0f172a',
    'Off Duty': '#0d9488',
    'Killer Jeans': '#4338ca',
    'Urban Monkey': '#ea580c',
    'The Beach Company': '#0891b2',
    'Levi’s': '#b91c1c',
    Nobero: '#4d7c0f',
    'Demo Bazaar': '#6b7280',
    'Demo Atelier': '#6b7280',
    'Demo Weaves': '#6b7280',
  }
  return (
    <span
      className="platform-badge"
      style={{ '--pc': colors[platform] || '#a78bfa' }}
    >
      <span className="platform-badge__dot" />
      {platform}
    </span>
  )
}

export function GoldRule() {
  return <span className="gold-rule" aria-hidden="true" />
}
