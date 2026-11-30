interface BrandLogoProps {
  compact?: boolean
  light?: boolean
}

export function BrandLogo({ compact = false, light = false }: BrandLogoProps) {
  return (
    <div className={`brand-lockup${light ? ' brand-lockup-light' : ''}`}>
      <svg className="brand-mark" viewBox="0 0 42 42" role="img" aria-label="Agap">
        <rect width="42" height="42" rx="13" fill="#0B3B36" />
        <path d="M12 13.5h15.5v13H12zM16 10v7m7-7v7M12 19h15.5" fill="none" stroke="#6EE7B7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 24.5h9.5m-4-4 4 4-4 4" fill="none" stroke="#6EE7B7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="brand-word">Agap</span>
      {!compact && <span className="brand-tagline">Every inquiry answered.<br />Every slot booked.</span>}
    </div>
  )
}
