/** The home hero's drafting grid, faded toward the center so the headline stays clean. Decorative. */
export function BlueprintBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full stroke-onbrand">
        <defs>
          <pattern id="bp-minor" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" strokeWidth="0.6" />
          </pattern>
          <pattern id="bp-major" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V80" fill="none" strokeWidth="1" />
          </pattern>
          <radialGradient id="bp-fade-g" cx="720" cy="300" r="640" gradientUnits="userSpaceOnUse" gradientTransform="translate(720 300) scale(1 0.5) translate(-720 -300)">
            <stop offset="0" stopColor="#262626" />
            <stop offset="0.45" stopColor="#3a3a3a" />
            <stop offset="1" stopColor="#ffffff" />
          </radialGradient>
          <mask id="bp-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="640">
            <rect width="1440" height="640" fill="url(#bp-fade-g)" stroke="none" />
          </mask>
        </defs>
        <g mask="url(#bp-fade)" opacity="0.4" stroke="none">
          <rect width="1440" height="640" fill="url(#bp-minor)" opacity="0.14" />
          <rect width="1440" height="640" fill="url(#bp-major)" opacity="0.26" />
        </g>
      </svg>
    </div>
  );
}

/** The mark's corner ticks, drawn around the search box. They close in while a search runs. */
export function SearchFrame({ working = false, children }: { working?: boolean; children: React.ReactNode }) {
  const tick = "frame-tick pointer-events-none absolute h-3.5 w-3.5 border-onbrand-soft";
  const at = (dx: number, dy: number) => ({ "--dx": `${dx}px`, "--dy": `${dy}px` }) as React.CSSProperties;
  return (
    <div className={`relative ${working ? "frame-working" : ""}`}>
      <span aria-hidden="true" className={`${tick} -left-2.5 -top-2.5 border-l border-t`} style={at(8, 8)} />
      <span aria-hidden="true" className={`${tick} -right-2.5 -top-2.5 border-r border-t`} style={at(-8, 8)} />
      <span aria-hidden="true" className={`${tick} -bottom-2.5 -left-2.5 border-b border-l`} style={at(8, -8)} />
      <span aria-hidden="true" className={`${tick} -bottom-2.5 -right-2.5 border-b border-r`} style={at(-8, -8)} />
      {children}
    </div>
  );
}
