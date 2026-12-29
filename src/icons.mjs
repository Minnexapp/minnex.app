// Canonical inline SVG icons and brand marks for Minnex (minnex.app).
// Zero external images or dark-mode filter hacks: all strokes adapt via CSS custom properties,
// while historical pigments remain true in both light parchment and dark espresso themes.

// Canonical W1.27 Master M mark for navigation and footer lockups.
export function minnexMarkInline(size = 26) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
  <circle cx="5" cy="19.5" r="0.62" fill="var(--ink)"/>
  <path d="M5 19.5 V7.2 C5 5.4 6.2 4.6 7.4 6 L13.6 14 C14.6 15.5 14.05 17 12 17 C9.95 17 9.4 15.5 10.4 14 L16.6 6 C17.8 4.6 19 5.4 19 7.2 V16" fill="none" stroke="var(--ink)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="19" cy="18.48" r="1.32" fill="#95421d"/>
</svg>`;
}

// Architectural blueprint-annotated canonical W1.27 Master M mark for the Name & Lineage card.
export function annotatedMarkDiagram() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 248" class="origin-annotated-svg" role="img" aria-label="Architectural callout diagram of the Minnex M trail mark showing the start dot, single continuous stroke on a 24 by 24 grid, retraced associative loop, and terracotta #95421d waypoint">
  <!-- Subtle architectural drafting frame and registration crosshairs -->
  <rect x="148" y="42" width="144" height="144" rx="28" fill="var(--tile-bg)" stroke="var(--tile-stroke)" stroke-width="1.25"/>
  <line x1="220" y1="30" x2="220" y2="42" stroke="var(--line-strong)" stroke-width="1"/>
  <line x1="136" y1="114" x2="148" y2="114" stroke="var(--line-strong)" stroke-width="1"/>
  <line x1="292" y1="114" x2="304" y2="114" stroke="var(--line-strong)" stroke-width="1"/>
  <path d="M148 34 V38 H152 M292 34 V38 H288 M148 194 V190 H152 M292 194 V190 H288" fill="none" stroke="var(--line-strong)" stroke-width="1"/>
  <text x="220" y="23" text-anchor="middle" class="d-mono-muted">W1.27 · 24×24 GRID</text>

  <!-- Canonical W1.27 Master M mark (exact geometry) -->
  <g transform="translate(136 28) scale(7)">
    <circle cx="5" cy="19.5" r="0.62" fill="var(--ink)"/>
    <path d="M5 19.5 V7.2 C5 5.4 6.2 4.6 7.4 6 L13.6 14 C14.6 15.5 14.05 17 12 17 C9.95 17 9.4 15.5 10.4 14 L16.6 6 C17.8 4.6 19 5.4 19 7.2 V16" fill="none" stroke="var(--ink)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="19" cy="18.48" r="1.32" fill="#95421d"/>
  </g>

  <!-- Callout 1: Start dot (left) -->
  <line x1="163" y1="164.5" x2="112" y2="164.5" class="d-route-dashed"/>
  <circle cx="163" cy="164.5" r="2.2" fill="var(--muted)"/>
  <text x="104" y="160" text-anchor="end" class="d-label">Start dot</text>
  <text x="104" y="175" text-anchor="end" class="d-sub">File enters trail</text>
  <text x="104" y="189" text-anchor="end" class="d-mono-muted">r 0.62 · ink</text>

  <!-- Callout 2: Continuous stroke (top-right) -->
  <line x1="276" y1="78" x2="314" y2="78" class="d-route-dashed"/>
  <circle cx="276" cy="78" r="2.2" fill="var(--muted)"/>
  <text x="322" y="74" class="d-label">Single stroke</text>
  <text x="322" y="89" class="d-sub">Continuous path</text>
  <text x="322" y="103" class="d-mono-muted">1.15u monoline</text>

  <!-- Callout 3: Destination waypoint (bottom-right) -->
  <line x1="283" y1="157.4" x2="314" y2="157.4" class="d-route-dashed"/>
  <circle cx="283" cy="157.4" r="2.2" fill="#95421d"/>
  <text x="322" y="153" class="d-label">Waypoint</text>
  <text x="322" y="168" class="d-sub">Terracotta pigment</text>
  <circle cx="326.5" cy="179.5" r="4" fill="#95421d"/>
  <text x="335" y="183" class="d-mono">#95421d</text>

  <!-- Callout 4: Retraced trail loop (bottom-center) -->
  <line x1="220" y1="154" x2="220" y2="206" class="d-route-dashed"/>
  <circle cx="220" cy="154" r="2.2" fill="var(--muted)"/>
  <text x="220" y="222" text-anchor="middle" class="d-label">Retraced trail loop</text>
  <text x="220" y="237" text-anchor="middle" class="d-sub">Associative memory crossing</text>
</svg>`;
}

// Clean, un-annotated canonical W1.27 Master M tile for compact uses.
export function canonicalMarkLarge(size = 180) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" class="origin-mark-svg" role="img" aria-label="Minnex M trail mark">
  <rect width="512" height="512" rx="116" fill="var(--tile-bg)"/>
  <rect x="6" y="6" width="500" height="500" rx="112" fill="none" stroke="var(--tile-stroke)" stroke-width="3"/>
  <g transform="translate(88 88) scale(14)">
    <circle cx="5" cy="19.5" r="0.32" fill="var(--ink)"/>
    <path d="M5 19.5 V7.2 C5 5.4 6.2 4.6 7.4 6 L13.6 14 C14.6 15.5 14.05 17 12 17 C9.95 17 9.4 15.5 10.4 14 L16.6 6 C17.8 4.6 19 5.4 19 7.2 V16" fill="none" stroke="var(--ink)" stroke-width="0.62" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="19" cy="18.155" r="1.155" fill="#95421d"/>
  </g>
</svg>`;
}

// Canonical Minnex Photos rounded-square tile (#356 optical medium master).
export function minnexPhotosTile(size = 72, cls = 'app-tile-svg app-tile-lg') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" class="${cls}" role="img" aria-label="Minnex Photos app icon">
  <rect width="512" height="512" rx="116" fill="var(--tile-bg)"/>
  <rect x="6" y="6" width="500" height="500" rx="112" fill="none" stroke="var(--tile-stroke)" stroke-width="2"/>
  <g transform="translate(88 88) scale(14)">
    <circle cx="2.5" cy="16.4" r="0.62" fill="var(--ink)"/>
    <path d="M2.5 16.4 L8.6 11.6 C11.4 9.6 11.6 6.6 8.6 6.6 C5.6 6.6 5.8 9.6 8.6 11.6 L12.2 15 L15 12.3 L21.5 16.7 V17.2 Q21.5 19.8 18.9 19.8 H5.1 Q2.5 19.8 2.5 17.2 V6.6 Q2.5 4 5.1 4 H18.9 Q21.5 4 21.5 6.6 V10.9" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="21.5" cy="13.6" r="1.4" fill="#a9761b"/>
  </g>
</svg>`;
}

// Canonical Minnex Study rounded-square tile (terracotta #95421d open book mark).
export function minnexStudyTile(size = 72, cls = 'app-tile-svg app-tile-lg') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" class="${cls}" role="img" aria-label="Minnex Study app icon">
  <rect width="512" height="512" rx="116" fill="var(--tile-bg)"/>
  <rect x="6" y="6" width="500" height="500" rx="112" fill="none" stroke="var(--tile-stroke)" stroke-width="2"/>
  <g transform="translate(88 88) scale(14)">
    <path d="M12.13 4.31 V19.28 M12.13 4.31 C13.7 2.9 16.6 2.2 19.2 2.3 C21.3 2.4 23 2.8 23.3 3.6 V15.2 M12.13 4.31 C10.6 2.9 7.6 2.2 5.2 2.3 C2.9 2.4 1 3 0.5 3.9 V17.68 C4.6 17.3 9.6 17.8 12.13 19.28 C14.5 20.2 14.4 22.7 12.13 22.7 C9.9 22.7 9.8 20.2 12.13 19.28 C14.4 17.8 18.2 17.4 20.38 17.81" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="23.03" cy="18.34" r="1.4" fill="#95421d"/>
  </g>
</svg>`;
}

// Six upcoming companion tiles drawn in the canonical W1.27 thin-line optical family
// (matching minnexPhotosTile's 512x512 grid, translate(88 88) scale(14), stroke-width 1.25, and r=1.4 pigment dot).
// Zero future app names appear anywhere in code, markup, attributes, or comments.
const SIBLING_GLYPHS = [
  {
    // Confirmed W1.27 glyph 1 (#a53f5b)
    markup: `
    <circle cx="2" cy="16" r="0.62" fill="var(--ink)"/>
    <path d="M2 16 H5 L6.6 13.4 L8.4 18.6 L11 14.6 C12.6 12.4 15.4 10.2 15.4 7.8 C15.4 6 14.2 5 12.9 5 C11.9 5 11.2 5.6 11 6.6 C10.8 5.6 10.1 5 9.1 5 C7.8 5 6.6 6 6.6 7.8 C6.6 10.2 9.4 12.4 11 14.6 L13.4 18.4 L14.8 16 H17.58" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="20.28" cy="16" r="1.4" fill="#a53f5b"/>`,
  },
  {
    // Confirmed W1.27 glyph 3 (#1f5b73)
    markup: `
    <circle cx="13.4" cy="15.5" r="0.62" fill="var(--ink)"/>
    <path d="M13.4 15.5 H9 Q4.8 15.5 4.8 11.3 V8.2 C4.8 4.4 4.3 2.4 2.9 2.4 C1.1 2.4 0.9 5.1 2.5 5.7 C3.6 6.1 5.5 5.5 7.6 5.5 H16.8 Q21 5.5 21 9.7 V11.3 Q21 15.5 16.8 15.5 H16.4 L18.08 18.02" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="19.58" cy="20.26" r="1.4" fill="#1f5b73"/>`,
  },
  {
    // Confirmed W1.27 glyph 4 (#3f7059) — symmetrical coin-slot gap via dasharray
    markup: `
    <path d="M16.2 7.6 L17.6 4.8 L18.6 8.8 C19.4 9.6 20 10.4 20.4 11.4 H21.6 Q22.4 11.4 22.4 12.2 V14.2 Q22.4 15 21.6 15 H20.2 C19.8 16 19 16.9 18 17.6 V20 Q18 20.8 17.2 20.8 H15.8 Q15 20.8 15 20 V18.8 C13.6 19.2 11.4 19.4 9.4 19 V20 Q9.4 20.8 8.6 20.8 H7.2 Q6.4 20.8 6.4 20 V17.4 C4.6 16.2 3.6 14.4 3.6 12.4 C3.6 10.4 2.9 7.9 1.4 8 C-0.1 8.2 -0.3 10.4 1.2 11.1 C2.6 11.7 3.8 10.6 4.8 9.4" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.8 9.4 C6.2 7.6 8.2 6.6 11 6.6" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4.34 999"/>
    <path d="M16.2 7.6 C15 7 13.2 6.6 11 6.6" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.62 999"/>
    <circle cx="11" cy="6.6" r="1.4" fill="#3f7059"/>`,
  },
  {
    // Confirmed W1.27 glyph 5 (#6a7043)
    markup: `
    <path d="M3.6 7.8 V5.8 Q3.6 3.4 6 3.4 H18 Q20.4 3.4 20.4 5.8 V7.8 H3.6 V18.6 Q3.6 21 6 21 H18 Q20.4 21 20.4 18.6 V7.8 M6.8 11.8 C7 10 8.4 9.2 10 9.2 C11.8 9.2 13.2 10.4 13 12 C12.8 13.6 10.6 14.6 8.8 16 C7.4 17.1 5.8 18 5.4 16.8 C5 15.2 6.8 14.2 8.4 14.8 C9.8 15.4 10.3 16.4 11.08 16.4" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="13.78" cy="16.42" r="1.4" fill="#6a7043"/>`,
  },
  {
    // Proposed W1.27 glyph 6 (#3f4e8c) — framed easel with ribbon loop
    markup: `
    <path d="M12 2.6 V4.8 M6.0 4.8 H18.0 Q19.4 4.8 19.4 6.2 V14.8 H4.6 V6.2 Q4.6 4.8 6.0 4.8 M3.2 14.8 H20.8 M8.2 14.8 L6.2 20.6 M15.8 14.8 L16.82 17.64 M7.6 12.0 C9.8 12.2 14.0 10.6 14.0 8.3 C14.0 6.7 10.0 6.7 10.0 8.3 C10.0 10.6 13.8 11.9 16.4 11.5" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="17.7" cy="20.24" r="1.4" fill="#3f4e8c"/>`,
  },
  {
    // Proposed W1.27 glyph 7 (#3b6a9a) — single-stroke silhouette loop
    markup: `
    <circle cx="3.8" cy="19.6" r="0.62" fill="var(--ink)"/>
    <path d="M3.8 19.6 C3.8 14.8 7.6 13.0 12.0 12.4 C15.2 11.6 16.0 9.0 15.8 6.8 C15.6 4.4 14.0 3.2 12.0 3.2 C10.0 3.2 8.4 4.4 8.2 6.8 C8.0 9.0 8.8 11.6 12.0 12.4 C15.6 12.9 18.6 14.3 19.5 16.8" fill="none" stroke="var(--ink)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="20.1" cy="19.5" r="1.4" fill="#3b6a9a"/>`,
  },
];

export function siblingTilesHtml() {
  return SIBLING_GLYPHS.map(
    (g) => `<div class="app-tile-slot">
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="60" height="60" class="app-tile-svg" role="img" aria-label="Upcoming Minnex app">
    <rect width="512" height="512" rx="116" fill="var(--tile-bg)"/>
    <rect x="6" y="6" width="500" height="500" rx="112" fill="none" stroke="var(--tile-stroke)" stroke-width="2"/>
    <g transform="translate(88 88) scale(14)">${g.markup}
    </g>
  </svg>
</div>`,
  ).join('\n');
}
