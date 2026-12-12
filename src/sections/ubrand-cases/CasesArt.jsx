// Abstract line motifs for /ubrand, one style for every block:
// soft blue-to-rose field, thin white lines, one gradient stroke (Craft Lions blue -> Tania red).

const STROKE = 2.2;

function Field({ id, children, viewBox = '0 0 400 300', className = '' }) {
  const vbW = Number(viewBox.split(' ')[2]);
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dbe6f7" />
          <stop offset="0.55" stopColor="#efe9ec" />
          <stop offset="1" stopColor="#f0d6d4" />
        </linearGradient>
        <linearGradient id={`${id}-ink`} gradientUnits="userSpaceOnUse" x1={vbW * 0.12} y1="0" x2={vbW * 0.85} y2="0">
          <stop offset="0" stopColor="#175ae8" />
          <stop offset="0.5" stopColor="#5a2a8a" />
          <stop offset="1" stopColor="#800020" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-bg)`} />
      {children(`url(#${id}-ink)`, `url(#${id}-glow)`)}
    </svg>
  );
}

// Hero: the path from point A to point B
export function ArtPath({ className }) {
  return (
    <Field id="art-path" viewBox="0 0 800 400" className={className}>
      {(ink, glow) => (
        <g fill="none" strokeLinecap="round">
          <circle cx="560" cy="170" r="190" fill={glow} />
          <circle cx="560" cy="170" r="120" stroke="#fff" strokeWidth={STROKE} opacity="0.8" />
          <circle cx="560" cy="170" r="170" stroke="#fff" strokeWidth={STROKE} opacity="0.45" />
          <path d="M120 300 C 240 300, 280 140, 400 170 S 520 260, 640 110" stroke={ink} strokeWidth="5" />
          <circle cx="120" cy="300" r="10" fill="#175ae8" />
          <circle cx="640" cy="110" r="12" fill="#800020" />
          <circle cx="640" cy="110" r="24" stroke="#800020" strokeWidth={STROKE} opacity="0.35" />
        </g>
      )}
    </Field>
  );
}

// Strategy: scattered dots that line up into one direction
export function ArtStrategy({ className }) {
  return (
    <Field id="art-strategy" className={className}>
      {(ink, glow) => (
        <g fill="none" strokeLinecap="round">
          <circle cx="200" cy="150" r="130" fill={glow} />
          {[[70, 90], [110, 210], [150, 120], [95, 160], [140, 60]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#fff" />
          ))}
          <path d="M180 150 L 320 150" stroke={ink} strokeWidth="5" />
          <path d="M300 130 L 324 150 L 300 170" stroke="#800020" strokeWidth="5" strokeLinejoin="round" />
        </g>
      )}
    </Field>
  );
}

// Fast launch: one line rising in steps
export function ArtLaunch({ className }) {
  return (
    <Field id="art-launch" className={className}>
      {(ink, glow) => (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="290" cy="90" r="120" fill={glow} />
          <path d="M60 240 H 340" stroke="#fff" strokeWidth={STROKE} opacity="0.7" />
          <path d="M70 230 L 140 200 L 190 205 L 250 140 L 330 70" stroke={ink} strokeWidth="5" />
          <circle cx="330" cy="70" r="9" fill="#800020" />
          <circle cx="330" cy="70" r="22" stroke="#fff" strokeWidth={STROKE} />
        </g>
      )}
    </Field>
  );
}

// On camera: a viewfinder with a record dot
export function ArtCamera({ className }) {
  return (
    <Field id="art-camera" className={className}>
      {(ink, glow) => (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="200" cy="150" r="130" fill={glow} />
          <path d="M120 100 V 80 H 145 M255 80 H 280 V 100 M280 200 V 220 H 255 M145 220 H 120 V 200" stroke={ink} strokeWidth="5" />
          <circle cx="200" cy="150" r="34" stroke="#fff" strokeWidth={STROKE} />
          <circle cx="262" cy="104" r="7" fill="#800020" />
        </g>
      )}
    </Field>
  );
}
