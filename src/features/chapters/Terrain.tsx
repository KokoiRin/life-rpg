// Soft sunlit layered hills illustration for a calm, airy exploration atmosphere.
export function Terrain() {
  return (
    <svg
      className="terrain"
      viewBox="0 0 640 200"
      aria-hidden="true"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id="sun-glow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fed7aa" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="hill-back" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ccfbf1" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="hill-mid" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#bfdbfe" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="hill-front" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#ecfdf5" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <circle cx="515" cy="56" r="46" fill="url(#sun-glow)" />
      <path
        d="M 40 200 C 145 122, 240 112, 345 148 C 445 182, 520 92, 640 120 L 640 200 Z"
        fill="url(#hill-back)"
      />
      <path
        d="M 140 200 C 245 135, 345 156, 445 112 C 525 78, 585 118, 640 132 L 640 200 Z"
        fill="url(#hill-mid)"
      />
      <path
        d="M 220 200 C 330 148, 435 162, 540 132 C 585 119, 615 134, 640 148 L 640 200 Z"
        fill="url(#hill-front)"
      />
      <path
        className="trail-path"
        d="M 285 188 C 350 162, 410 156, 466 128 C 510 106, 545 104, 585 88"
        fill="none"
        stroke="#0f9d76"
        strokeWidth="1.5"
        strokeDasharray="4 6"
        strokeLinecap="round"
        opacity="0.38"
      />
      <circle cx="466" cy="128" r="3.5" fill="#0f9d76" opacity="0.45" />
      <circle cx="585" cy="88" r="4.5" fill="#f59e0b" opacity="0.55" />
    </svg>
  )
}
