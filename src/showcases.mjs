// Crisp, authentic HTML/CSS + SVG stylized Minnex Photos UI showcases.
// Unified around the fictional "United Kingdom and Sweden" (12–19 June 2023) trip featuring
// fictional travelers Jonas & Ida and open-licensed Wikimedia Commons Scotland photography.

function avatarMedallion(initials, bg, ring = false, size = 34) {
  const ringCls = ring ? ' mk-av-ring' : '';
  return `<span class="mk-av${ringCls}" style="--av-bg:${bg};--av-sz:${size}px" aria-hidden="true">
    <svg viewBox="0 0 36 36" width="${size}" height="${size}">
      <circle cx="18" cy="18" r="18" fill="${bg}"/>
      <circle cx="18" cy="13.2" r="5.2" fill="rgba(42,33,24,0.16)"/>
      <path d="M8.5 31.5 C9.8 24.4, 13.4 21.5, 18 21.5 C22.6 21.5, 26.2 24.4, 27.5 31.5" fill="rgba(42,33,24,0.16)"/>
    </svg>
    <span class="mk-av-txt">${initials}</span>
  </span>`;
}

function avatarPhoto(src, ring = false, size = 34) {
  const ringCls = ring ? ' mk-av-ring' : '';
  return `<span class="mk-av mk-av-photo${ringCls}" style="--av-sz:${size}px" aria-hidden="true">
    <img src="${src}" width="128" height="128" alt="" loading="lazy">
  </span>`;
}

// ---------------------------------------------------------------------------
// 1. Day Hops & Travel Arcs — June 2023 Scotland Trip (mockDayHops)
// ---------------------------------------------------------------------------
export function mockDayHops() {
  return `<div class="mk-window mk-dotted" role="img" aria-label="Minnex Photos timeline showing June 2023 with dashed travel hop arcs from Home through Gardermoen and Stockholm-Arlanda to Edinburgh (1,761 km), on through the Cairngorms to Nethy Bridge (171 km), and north to Cawdor Castle and Highland Lochs (117 km)">
  <div class="mk-month-head">
    <span class="mk-serif-lg">June 2023</span>
    <span class="mk-muted-sm">525 photos</span>
  </div>

  <!-- Hop 1: Home -> Gardermoen -> Stockholm-Arlanda (plane) -> Gogar -> Edinburgh (1,761 km) -->
  <div class="mk-hop">
    <svg class="mk-hop-svg" viewBox="0 0 920 56" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M 30 34 Q 108 6 186 34 Q 272 6 358 34 Q 524 2 690 34 Q 765 10 840 34" fill="none" stroke="#8f7d65" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>
      <!-- Tiny crisp plane icon at crest of Stockholm-Arlanda -> Gogar leg -->
      <g transform="translate(524 18) scale(0.86)" fill="#7d6c56">
        <path d="M -7 -1.5 L 1 -1.5 L 5 -6 L 7 -6 L 4.5 -1.5 L 9 -1.5 L 11 -3.5 L 12.2 -3.5 L 11 0 L 12.2 3.5 L 11 3.5 L 9 1.5 L 4.5 1.5 L 7 6 L 5 6 L 1 1.5 L -7 1.5 Z"/>
      </g>
      <circle cx="30" cy="34" r="3.6" fill="#faf7f2" stroke="#8f7d65" stroke-width="1.6"/>
      <circle cx="186" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="358" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="690" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="840" cy="34" r="4.2" fill="#9a6b24"/>
      <text x="30" y="52" text-anchor="middle" class="mk-hop-lbl">Home</text>
      <text x="186" y="52" text-anchor="middle" class="mk-hop-lbl">Gardermoen</text>
      <text x="358" y="52" text-anchor="middle" class="mk-hop-lbl">Stockholm&#8211;Arlanda</text>
      <text x="690" y="52" text-anchor="middle" class="mk-hop-lbl">Gogar</text>
      <text x="840" y="52" text-anchor="middle" class="mk-hop-lbl mk-hop-dest">Edinburgh</text>
      <text x="854" y="34" text-anchor="start" class="mk-hop-km">1,761 km</text>
    </svg>
  </div>

  <div class="mk-day-line">
    <strong>Monday 12</strong>
    <span>Princes Street &#183; &#9728; 20&#176; &#183; with Jonas, Ida</span>
    <span class="mk-day-cnt">42</span>
  </div>

  <div class="mk-strip mk-strip-5">
    <div class="mk-tile">
      <img src="/img/scotland/01-arlanda-plane.webp" width="720" height="480" alt="" loading="lazy">
    </div>
    <div class="mk-tile mk-tile-stack">
      <img src="/img/scotland/02-edinburgh-castle.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-white">&#215;4</span>
    </div>
    <div class="mk-tile">
      <img src="/img/scotland/02b-edinburgh-travelers.webp" width="720" height="480" alt="" loading="lazy">
    </div>
    <div class="mk-tile mk-tile-stack">
      <img src="/img/scotland/03-royal-mile.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-white">&#215;3</span>
    </div>
    <div class="mk-tile">
      <img src="/img/scotland/04-fish-chips.webp" width="720" height="480" alt="" loading="lazy">
    </div>
  </div>

  <!-- Hop 2: Edinburgh -> Blairgowrie -> Ballater -> Strathdon -> Nethy Bridge (171 km) -->
  <div class="mk-hop mk-hop-2">
    <svg class="mk-hop-svg" viewBox="0 0 920 56" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M 30 34 Q 158 8 286 34 Q 388 10 490 34 Q 584 10 678 34 Q 759 10 840 34" fill="none" stroke="#8f7d65" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>
      <circle cx="30" cy="34" r="3.4" fill="#faf7f2" stroke="#8f7d65" stroke-width="1.6"/>
      <circle cx="286" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="490" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="678" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="840" cy="34" r="4.2" fill="#9a6b24"/>
      <text x="30" y="52" text-anchor="middle" class="mk-hop-lbl">Edinburgh</text>
      <text x="286" y="52" text-anchor="middle" class="mk-hop-lbl">Blairgowrie</text>
      <text x="490" y="52" text-anchor="middle" class="mk-hop-lbl">Ballater</text>
      <text x="678" y="52" text-anchor="middle" class="mk-hop-lbl">Strathdon</text>
      <text x="840" y="52" text-anchor="middle" class="mk-hop-lbl mk-hop-dest">Nethy Bridge</text>
      <text x="854" y="34" text-anchor="start" class="mk-hop-km">171 km</text>
    </svg>
  </div>

  <div class="mk-day-line">
    <strong>Wednesday 14</strong>
    <span>Cairngorms National Park &#183; &#9728; 21&#176;</span>
    <span class="mk-day-cnt">39</span>
  </div>

  <div class="mk-strip mk-strip-4">
    <div class="mk-tile">
      <img src="/img/scotland/05-cairngorms-road.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-dark">0:14</span>
    </div>
    <div class="mk-tile mk-tile-stack">
      <img src="/img/scotland/06-nethy-bridge.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-white">&#215;3</span>
    </div>
    <div class="mk-tile">
      <img src="/img/scotland/10-whisky.webp" width="720" height="480" alt="" loading="lazy">
    </div>
    <div class="mk-tile mk-tile-stack">
      <img src="/img/scotland/11-forres-coast.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-white">&#215;2</span>
    </div>
  </div>

  <!-- Hop 3: Forres -> Nairn -> Helmsdale -> Kinbrace -> Highland Lochs (117 km) -->
  <div class="mk-hop mk-hop-2">
    <svg class="mk-hop-svg" viewBox="0 0 920 56" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M 30 34 Q 146 10 262 34 Q 378 10 494 34 Q 588 10 682 34 Q 761 10 840 34" fill="none" stroke="#8f7d65" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>
      <circle cx="30" cy="34" r="3.4" fill="#faf7f2" stroke="#8f7d65" stroke-width="1.6"/>
      <circle cx="262" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="494" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="682" cy="34" r="2.6" fill="#a89880"/>
      <circle cx="840" cy="34" r="4.2" fill="#9a6b24"/>
      <text x="30" y="52" text-anchor="middle" class="mk-hop-lbl">Forres</text>
      <text x="262" y="52" text-anchor="middle" class="mk-hop-lbl">Nairn</text>
      <text x="494" y="52" text-anchor="middle" class="mk-hop-lbl">Helmsdale</text>
      <text x="682" y="52" text-anchor="middle" class="mk-hop-lbl">Kinbrace</text>
      <text x="840" y="52" text-anchor="middle" class="mk-hop-lbl mk-hop-dest">Highland Lochs</text>
      <text x="854" y="34" text-anchor="start" class="mk-hop-km">117 km</text>
    </svg>
  </div>

  <div class="mk-day-line">
    <strong>Friday 16</strong>
    <span>Cawdor Castle &amp; Highlands &#183; &#9728; 23&#176; &#183; with Jonas, Ida</span>
    <span class="mk-day-cnt">107</span>
  </div>

  <div class="mk-strip mk-strip-3">
    <div class="mk-tile mk-tile-stack">
      <img src="/img/scotland/07-cawdor-castle.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-white">&#215;4</span>
    </div>
    <div class="mk-tile">
      <img src="/img/scotland/08-cawdor-garden.webp" width="720" height="480" alt="" loading="lazy">
    </div>
    <div class="mk-tile mk-tile-stack">
      <img src="/img/scotland/09-highland-loch.webp" width="720" height="480" alt="" loading="lazy">
      <span class="mk-badge-white">&#215;3</span>
    </div>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 2. Trip Overview — United Kingdom and Sweden (12–19 June 2023) (mockTripView)
// ---------------------------------------------------------------------------
export function mockTripView() {
  return `<div class="mk-window mk-trip" role="img" aria-label="Minnex Photos Trip view for United Kingdom and Sweden (12 to 19 June 2023): 8 days, 525 photos, 980 km from home, North Sea route map from Oslo and Stockholm to Edinburgh and the Scottish Highlands, and Day by day cards">
  <div class="mk-crumb">&#8249; Trips</div>
  <div class="mk-trip-head">
    <div>
      <div class="mk-serif-xl">United Kingdom and Sweden</div>
      <div class="mk-muted-sm">12 &#8211; 19 June 2023</div>
    </div>
    <span class="mk-pill-outline">Show these photos</span>
  </div>

  <div class="mk-kpi-row">
    <div class="mk-kpi"><strong>8</strong><span>days</span></div>
    <div class="mk-kpi"><strong>525</strong><span>photos</span></div>
    <div class="mk-kpi"><strong>980 km</strong><span>from home</span></div>
    <div class="mk-kpi"><strong>3,413 km</strong><span>moving around there</span></div>
    <div class="mk-kpi"><strong>14&#176; to 27&#176;</strong><span>weather</span></div>
    <div class="mk-kpi"><strong>GB, SE, NO</strong><span>countries</span></div>
  </div>

  <div class="mk-map-frame">
    <svg viewBox="0 0 920 276" class="mk-map-svg" aria-hidden="true">
      <!-- North Sea & Baltic water -->
      <rect width="920" height="276" fill="#cddfe8"/>

      <!-- Scotland & Northern Britain landmass (left) -->
      <path d="M 102 276 L 86 244 L 68 206 L 88 182 L 74 152 L 96 124 L 84 94 L 106 72 L 146 66 L 160 84 L 142 104 L 166 112 L 194 114 L 204 134 L 182 162 L 166 196 L 180 210 L 176 238 L 210 276 Z" fill="#d8e9d2" stroke="#b5c9ae" stroke-width="1"/>
      <!-- Hebrides & Orkney accents -->
      <path d="M 60 112 C 66 102, 76 104, 74 118 C 68 124, 58 120, 60 112 Z" fill="#d8e9d2" stroke="#b5c9ae" stroke-width="0.9"/>
      <path d="M 122 44 C 134 38, 146 44, 142 54 C 132 58, 118 52, 122 44 Z" fill="#d8e9d2" stroke="#b5c9ae" stroke-width="0.9"/>

      <!-- Southern Norway & Sweden (right) -->
      <path d="M 420 0 L 920 0 L 920 264 L 856 268 L 802 254 L 784 228 L 764 244 L 716 250 L 688 228 L 672 184 L 656 146 L 620 118 L 606 76 L 560 98 L 516 120 L 474 136 L 444 128 L 424 100 L 420 56 Z" fill="#d8e9d2" stroke="#b5c9ae" stroke-width="1"/>
      <!-- Denmark (Jutland & Zealand) -->
      <path d="M 546 276 L 542 232 L 566 196 L 598 184 L 616 206 L 604 236 L 622 250 L 614 276 Z" fill="#d8e9d2" stroke="#b5c9ae" stroke-width="1"/>
      <path d="M 636 226 C 652 218, 672 226, 668 244 C 656 254, 634 246, 636 226 Z" fill="#d8e9d2" stroke="#b5c9ae" stroke-width="1"/>
      <!-- Swedish lakes -->
      <ellipse cx="694" cy="108" rx="18" ry="11" fill="#cddfe8" transform="rotate(-18 694 108)"/>
      <ellipse cx="732" cy="128" rx="6" ry="16" fill="#cddfe8" transform="rotate(14 732 128)"/>
      <!-- Border line Norway / Sweden -->
      <path d="M 630 0 L 636 62 L 624 114" fill="none" stroke="#a6baa0" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- Sea & Place Labels -->
      <text x="352" y="218" text-anchor="middle" class="mk-map-sea">NORTH SEA</text>
      <text x="726" y="46" class="mk-map-place">SWEDEN</text>
      <text x="582" y="256" class="mk-map-place">DENMARK</text>
      <text x="454" y="102" class="mk-map-city">Stavanger</text>
      <text x="598" y="34" class="mk-map-city">Oslo</text>
      <text x="826" y="84" class="mk-map-city">Stockholm</text>
      <text x="676" y="176" class="mk-map-city">Gothenburg</text>
      <text x="646" y="250" class="mk-map-city">Copenhagen</text>
      <text x="158" y="70" class="mk-map-city">Wick</text>
      <text x="192" y="144" class="mk-map-city">Aberdeen</text>
      <text x="128" y="232" text-anchor="end" class="mk-map-city">Glasgow</text>
      <text x="178" y="232" class="mk-map-city">Edinburgh</text>

      <!-- Route: Oslo -> Stockholm (6) -> North Sea flight -> Edinburgh (200) -> Highland loop -->
      <path d="M 604 42 L 836 62 L 154 226 L 150 176 L 130 144 L 152 126 L 134 94 L 116 86 L 114 112 L 94 182 L 154 226" fill="none" stroke="#5b4e3d" stroke-width="1.75" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Oslo origin dot -->
      <circle cx="604" cy="42" r="3.2" fill="#fffdf8" stroke="#5b4e3d" stroke-width="1.6"/>

      <!-- Numbered bronze cluster pins matching Scotland & Sweden trip -->
      <g transform="translate(836 62)">
        <circle r="12.5" fill="#8b6226" stroke="#fffdf8" stroke-width="2"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">6</text>
      </g>
      <g transform="translate(154 226)">
        <circle r="17.5" fill="#8b6226" stroke="#fffdf8" stroke-width="2.2"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">200</text>
      </g>
      <g transform="translate(150 176)">
        <circle r="11.5" fill="#8b6226" stroke="#fffdf8" stroke-width="1.8"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">9</text>
      </g>
      <g transform="translate(130 144)">
        <circle r="15.5" fill="#8b6226" stroke="#fffdf8" stroke-width="2"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">102</text>
      </g>
      <g transform="translate(152 126)">
        <circle r="13.5" fill="#8b6226" stroke="#fffdf8" stroke-width="2"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">55</text>
      </g>
      <g transform="translate(116 86)">
        <circle r="15.5" fill="#8b6226" stroke="#fffdf8" stroke-width="2"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">118</text>
      </g>
      <g transform="translate(136 94)">
        <circle r="10.5" fill="#8b6226" stroke="#fffdf8" stroke-width="1.8"/>
        <text y="3.5" text-anchor="middle" class="mk-pin-num">4</text>
      </g>
      <g transform="translate(114 114)">
        <circle r="10.5" fill="#8b6226" stroke="#fffdf8" stroke-width="1.8"/>
        <text y="3.5" text-anchor="middle" class="mk-pin-num">3</text>
      </g>
      <g transform="translate(94 182)">
        <circle r="11" fill="#8b6226" stroke="#fffdf8" stroke-width="1.8"/>
        <text y="4" text-anchor="middle" class="mk-pin-num">6</text>
      </g>
    </svg>
    <div class="mk-map-zoom" aria-hidden="true"><span>+</span><span>&#8722;</span></div>
    <div class="mk-map-attr">&#169; OpenStreetMap contributors &#183; Protomaps &#183; &#169; Kartverket</div>
  </div>

  <div class="mk-subhead">Day by day</div>
  <div class="mk-day-cards mk-day-cards-6">
    <div class="mk-day-card">
      <img src="/img/scotland/04-fish-chips.webp" width="720" height="480" alt="" loading="lazy">
      <strong>Mon 12 Jun</strong>
      <span>Edinburgh</span>
      <span>42 photos &#183; &#9728; 20&#176;</span>
    </div>
    <div class="mk-day-card">
      <img src="/img/scotland/03-royal-mile.webp" width="720" height="480" alt="" loading="lazy">
      <strong>Tue 13 Jun</strong>
      <span>Royal Mile</span>
      <span>76 photos &#183; &#9728; 21&#176;</span>
    </div>
    <div class="mk-day-card">
      <img src="/img/scotland/05-cairngorms-road.webp" width="720" height="480" alt="" loading="lazy">
      <strong>Wed 14 Jun</strong>
      <span>Cairngorms</span>
      <span>39 photos &#183; &#9728; 21&#176;</span>
    </div>
    <div class="mk-day-card">
      <img src="/img/scotland/10-whisky.webp" width="720" height="480" alt="" loading="lazy">
      <strong>Thu 15 Jun</strong>
      <span>Speyside</span>
      <span>76 photos &#183; &#9925; 20&#176;</span>
    </div>
    <div class="mk-day-card">
      <img src="/img/scotland/07-cawdor-castle.webp" width="720" height="480" alt="" loading="lazy">
      <strong>Fri 16 Jun</strong>
      <span>Cawdor Castle</span>
      <span>107 photos &#183; &#9728; 23&#176;</span>
    </div>
    <div class="mk-day-card">
      <img src="/img/scotland/09-highland-loch.webp" width="720" height="480" alt="" loading="lazy">
      <strong>Sat 17 Jun</strong>
      <span>Highland Lochs</span>
      <span>100 photos &#183; &#9925; 18&#176;</span>
    </div>
  </div>

  <div class="mk-trip-people">
    <span class="mk-trip-people-lbl">With</span>
    <span class="mk-trip-person">${avatarPhoto('/img/scotland/avatar-jonas.webp', false, 26)}<span>Jonas</span></span>
    <span class="mk-trip-person">${avatarPhoto('/img/scotland/avatar-ida.webp', false, 26)}<span>Ida</span></span>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 3. Smart Place Matching ("Why here") — Edinburgh Old Town (mockWhyHere)
// ---------------------------------------------------------------------------
export function mockWhyHere() {
  return `<div class="mk-window mk-why" role="img" aria-label="Minnex Photos Smart location placement showing Edinburgh Old Town street map beside Why here evidence cards linking untagged photos to Royal Mile and Edinburgh Castle">
  <div class="mk-why-bar">
    <strong>Tuesday 13 June 2023, 14:48&#8211;14:54</strong>
    <span>Old Town, Edinburgh &#183; &#9728; 21&#176; &#183; with Jonas, Ida</span>
  </div>

  <div class="mk-why-split">
    <div class="mk-why-map">
      <svg viewBox="0 0 460 360" class="mk-map-svg" aria-hidden="true">
        <!-- Warm Protomaps Edinburgh Old Town & Princes Street Gardens base -->
        <rect width="460" height="360" fill="#f1ede4"/>
        <!-- Princes Street Gardens green valley -->
        <path d="M 18 76 C 110 68, 224 62, 336 74 L 352 132 C 254 140, 146 144, 34 148 Z" fill="#d4e6ce"/>
        <!-- Calton Hill greenery (top right) -->
        <path d="M 378 18 C 418 14, 448 28, 460 52 L 460 112 C 424 114, 392 98, 376 74 Z" fill="#d4e6ce"/>
        <!-- Castle Esplanade rock contour -->
        <path d="M 68 164 C 102 152, 144 158, 152 190 C 146 218, 94 226, 66 202 Z" fill="#e2ded4"/>
        <!-- Crisp street grid: Princes Street, Royal Mile / High Street, The Mound, North Bridge -->
        <g stroke="#ffffff" stroke-linecap="round" fill="none">
          <path d="M 0 64 L 460 48" stroke-width="5.5"/>
          <path d="M 148 196 L 460 170" stroke-width="5.5"/>
          <path d="M 220 56 L 234 360" stroke-width="4.5"/>
          <path d="M 342 52 L 356 360" stroke-width="5"/>
          <path d="M 88 212 L 246 266 L 460 250" stroke-width="4"/>
          <path d="M 0 242 L 152 222" stroke-width="3.5"/>
          <path d="M 152 222 L 194 360" stroke-width="3.5"/>
        </g>
        <text x="154" y="106" class="mk-map-place">Princes Street Gardens</text>
        <text x="386" y="70" class="mk-map-place">Calton Hill</text>
        <text x="272" y="294" class="mk-map-place">Old Town</text>
        <text x="260" y="160" class="mk-map-city">High Street</text>

        <!-- Nearby gray reference cluster dot -->
        <circle cx="332" cy="176" r="10" fill="#9a9387" stroke="#fffdf8" stroke-width="1.8"/>
        <text x="332" y="180" text-anchor="middle" class="mk-pin-num">14</text>

        <!-- Active suggestion pill 1: Royal Mile (warm bronze) -->
        <g transform="translate(216 178)">
          <rect x="0" y="0" width="114" height="28" rx="14" fill="#fffdf8" stroke="#8b6226" stroke-width="1.6"/>
          <circle cx="15" cy="14" r="9.5" fill="#8b6226"/>
          <text x="15" y="17.5" text-anchor="middle" class="mk-pin-num">4</text>
          <text x="32" y="18" class="mk-map-pill-txt">Royal Mile</text>
        </g>

        <!-- Active suggestion pill 2: Edinburgh Castle (sage) -->
        <g transform="translate(46 176)">
          <rect x="0" y="0" width="144" height="28" rx="14" fill="#fffdf8" stroke="#2f7465" stroke-width="1.6"/>
          <circle cx="15" cy="14" r="9.5" fill="#2f7465"/>
          <text x="15" y="17.5" text-anchor="middle" class="mk-pin-num">3</text>
          <text x="32" y="18" class="mk-map-pill-txt">Edinburgh Castle</text>
        </g>
      </svg>
      <div class="mk-map-attr">&#169; OpenStreetMap contributors &#183; Protomaps &#183; &#169; Kartverket</div>
    </div>

    <div class="mk-why-list">
      <div class="mk-why-card">
        <div class="mk-why-head">
          <div class="mk-why-title">
            <span class="mk-dot" style="background:#8b6226"></span>
            <div><strong>Royal Mile</strong><span>Edinburgh &#183; United Kingdom</span></div>
          </div>
          <div class="mk-why-acts">
            <span class="mk-why-cnt">4</span>
            <span class="mk-why-link">Choose all</span>
            <span class="mk-pill-outline">Assign here</span>
          </div>
        </div>
        <div class="mk-why-thumbs">
          <img src="/img/scotland/03-royal-mile.webp" width="720" height="480" alt="" loading="lazy">
          <img src="/img/scotland/02b-edinburgh-travelers.webp" width="720" height="480" alt="" loading="lazy">
          <img src="/img/scotland/04-fish-chips.webp" width="720" height="480" alt="" loading="lazy">
          <img src="/img/scotland/10-whisky.webp" width="720" height="480" alt="" loading="lazy">
        </div>
        <div class="mk-why-reason">
          <div><strong>Why here</strong> 1 photo taken minutes before &#183; 4 photos that look like these &#183; 14 photos the same day</div>
          <div class="mk-why-ev">
            <span>14:51 <i class="mk-ev-dot" style="background:#8b6226"></i><i class="mk-ev-dot" style="background:#5a7d95"></i></span>
            <span>14:50 <i class="mk-ev-dot" style="background:#8b6226"></i><i class="mk-ev-dot" style="background:#5a7d95"></i></span>
            <span>14:49 <i class="mk-ev-dot" style="background:#8b6226"></i></span>
          </div>
        </div>
      </div>

      <div class="mk-why-card">
        <div class="mk-why-head">
          <div class="mk-why-title">
            <span class="mk-dot" style="background:#2f7465"></span>
            <div><strong>Edinburgh Castle</strong><span>Edinburgh &#183; United Kingdom</span></div>
          </div>
          <div class="mk-why-acts">
            <span class="mk-why-cnt">3</span>
            <span class="mk-why-link">Choose all</span>
            <span class="mk-pill-outline">Assign here</span>
          </div>
        </div>
        <div class="mk-why-thumbs mk-why-thumbs-3">
          <img src="/img/scotland/02-edinburgh-castle.webp" width="720" height="480" alt="" loading="lazy">
          <img src="/img/scotland/12-edinburgh-park.webp" width="720" height="480" alt="" loading="lazy">
          <img src="/img/scotland/02b-edinburgh-travelers.webp" width="720" height="480" alt="" loading="lazy">
        </div>
        <div class="mk-why-reason">
          <div><strong>Why here</strong> 2 photos that look like these &#183; 9 photos on the days around</div>
        </div>
      </div>
    </div>
  </div>

  <div class="mk-why-foot">
    <span><strong>7 photos</strong> to 2 places</span>
    <span class="mk-pill-ink">Apply locations</span>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 4A. Your Family 4-Generation Tree + Remembering Card (mockFamilyTree)
// ---------------------------------------------------------------------------
export function mockFamilyTree() {
  return `<div class="mk-window mk-fam" role="img" aria-label="Minnex Photos Your family four-generation tree connecting Olav and Astrid through Henrik and Maren to Maria, Jonas, and Ida, and Sofie and Lukas, with a Remembering Olav card below">
  <div class="mk-serif-lg" style="margin-bottom:14px;">Your family</div>

  <div class="mk-tree">
    <!-- Gen 1: Grandparents -->
    <div class="mk-tree-row mk-tree-couple">
      <div class="mk-person">
        ${avatarMedallion('O', '#d8cec0', false, 44)}
        <strong>Olav</strong>
        <span>grandparent &#183; 1924&#8211;2008</span>
      </div>
      <div class="mk-tree-hlink" aria-hidden="true"></div>
      <div class="mk-person">
        ${avatarMedallion('A', '#dfd3c4', false, 44)}
        <strong>Astrid</strong>
        <span>grandparent &#183; 1926&#8211;2014</span>
      </div>
    </div>
    <div class="mk-tree-stem" aria-hidden="true"></div>

    <!-- Gen 2: Parents -->
    <div class="mk-tree-row mk-tree-couple">
      <div class="mk-person">
        ${avatarMedallion('H', '#ccd5cd', false, 44)}
        <strong>Henrik</strong>
        <span>parent &#183; 1951</span>
      </div>
      <div class="mk-tree-hlink" aria-hidden="true"></div>
      <div class="mk-person">
        ${avatarMedallion('M', '#e3d5be', false, 44)}
        <strong>Maren</strong>
        <span>parent &#183; 1953</span>
      </div>
    </div>
    <div class="mk-tree-branch mk-tree-branch-2" aria-hidden="true"></div>

    <!-- Gen 3: Sibling + You & Partner (matching Jonas & Ida from Scotland trip!) -->
    <div class="mk-tree-row mk-tree-gen3">
      <div class="mk-person">
        ${avatarMedallion('M', '#dfcbc0', false, 44)}
        <strong>Maria</strong>
        <span>sibling &#183; 43</span>
      </div>
      <div class="mk-tree-pair-you">
        <div class="mk-person">
          ${avatarPhoto('/img/scotland/avatar-jonas.webp', true, 44)}
          <strong>Jonas</strong>
          <span>you &#183; 46</span>
        </div>
        <div class="mk-tree-hlink" aria-hidden="true"></div>
        <div class="mk-person">
          ${avatarPhoto('/img/scotland/avatar-ida.webp', false, 44)}
          <strong>Ida</strong>
          <span>partner &#183; 44</span>
        </div>
      </div>
    </div>
    <div class="mk-tree-branch mk-tree-branch-kids" aria-hidden="true"></div>

    <!-- Gen 4: Children -->
    <div class="mk-tree-row mk-tree-kids">
      <div class="mk-person">
        ${avatarMedallion('S', '#e5d4c5', false, 40)}
        <strong>Sofie</strong>
        <span>15</span>
      </div>
      <div class="mk-person">
        ${avatarMedallion('L', '#ced8d0', false, 40)}
        <strong>Lukas</strong>
        <span>12</span>
      </div>
    </div>
  </div>

  <div class="mk-remember-row">
    <div class="mk-remember">
      ${avatarMedallion('O', '#d8cec0', false, 30)}
      <div>
        <strong>Remembering Olav</strong>
        <span>In 12 days &#183; 19 Oct</span>
      </div>
    </div>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 4B. Social Circles · Seasons Decade Timeline (mockSocialCircles)
// ---------------------------------------------------------------------------
export function mockSocialCircles() {
  const miniStack = (items) =>
    `<span class="mk-av-stack">${items
      .map((item) =>
        item.photo ? avatarPhoto(item.photo, false, 22) : avatarMedallion(item.i, item.c, false, 22),
      )
      .join('')}</span>`;

  return `<div class="mk-window mk-circles" role="img" aria-label="Minnex Photos People Social circles Seasons timeline across 2000 to 2026 showing Family, Alpine Club, Nordic Studio, and a dashed automatic suggested group">
  <div class="mk-circles-top">
    <div class="mk-serif-lg">People</div>
    <div class="mk-tabs">
      <span>Everyone</span>
      <span class="is-on">Social circles</span>
    </div>
    <div class="mk-pills-row">
      <span class="mk-chip-sm">Untangle</span>
      <span class="mk-chip-sm is-on">Seasons</span>
      <span class="mk-chip-sm">Circles</span>
      <span class="mk-chip-sm">Around you</span>
    </div>
  </div>

  <div class="mk-lanes">
    <div class="mk-lanes-head">
      <span></span>
      <div class="mk-decades">
        <span>&#8217;00</span><span>&#8217;05</span><span>&#8217;10</span><span>&#8217;15</span><span>&#8217;20</span><span>&#8217;26</span>
      </div>
    </div>

    <div class="mk-lane">
      <div class="mk-lane-lbl">
        <strong>Family</strong>
        <span class="mk-tag-warm">Family</span>
      </div>
      <div class="mk-lane-track">
        <div class="mk-band mk-band-warm" style="left:4%;width:95%;">
          ${miniStack([
            { photo: '/img/scotland/avatar-jonas.webp' },
            { photo: '/img/scotland/avatar-ida.webp' },
            { i: 'H', c: '#ccd5cd' },
            { i: 'M', c: '#e3d5be' },
            { i: 'S', c: '#e5d4c5' },
          ])}
          <span>14 people &#183; 2001&#8211;2026</span>
        </div>
      </div>
    </div>

    <div class="mk-lane">
      <div class="mk-lane-lbl">
        <strong>Alpine Club</strong>
        <span class="mk-tag-muted">Your circle</span>
      </div>
      <div class="mk-lane-track">
        <div class="mk-band mk-band-stone" style="left:16%;width:83%;">
          ${miniStack([
            { photo: '/img/scotland/avatar-jonas.webp' },
            { i: 'M', c: '#dfcbc0' },
            { i: 'K', c: '#e3d5be' },
            { i: 'N', c: '#cfd6d2' },
          ])}
          <span>8 people &#183; 2004&#8211;2026</span>
        </div>
      </div>
    </div>

    <div class="mk-lane">
      <div class="mk-lane-lbl">
        <strong>Nordic Studio</strong>
        <span class="mk-tag-muted">Your circle</span>
      </div>
      <div class="mk-lane-track">
        <div class="mk-band mk-band-stone" style="left:44%;width:51%;">
          ${miniStack([
            { photo: '/img/scotland/avatar-ida.webp' },
            { i: 'K', c: '#c9d2db' },
            { i: 'E', c: '#dfd0c4' },
            { i: 'N', c: '#ccd5cd' },
          ])}
          <span>18 people &#183; 2012&#8211;2025</span>
        </div>
      </div>
    </div>

    <div class="mk-lane">
      <div class="mk-lane-lbl">
        <strong>Nora &amp; Erik&#8230;</strong>
        <span class="mk-tag-ghost">suggested</span>
      </div>
      <div class="mk-lane-track">
        <div class="mk-band mk-band-dashed" style="left:48%;width:45%;">
          ${miniStack([
            { i: 'N', c: '#e2d4bc' },
            { i: 'E', c: '#ccd5cd' },
            { i: '?', c: '#e5dfd3' },
          ])}
          <span>11 people, 3 not named &#183; 2014&#8211;2021</span>
        </div>
      </div>
    </div>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 5. Visual Facet Explorer — Harmonized with Scotland Trip (mockFacetsBar)
// ---------------------------------------------------------------------------
export function mockFacetsBar() {
  return `<div class="mk-window mk-facets" role="img" aria-label="Minnex Photos visual facet explorer bar with When histogram, People portraits of Jonas and Ida, Scotland Places mini-map, UK and Sweden Events, Seen tags, Color wheel, Weather, Capture modes, and Camera sources">
  <div class="mk-chrome-row">
    <div class="mk-search-box">&#8981; Search people, places, dates, cameras&#8230;</div>
    <div class="mk-groupby">
      <span class="mk-muted-xs">Group by</span>
      <span class="mk-seg-mini">
        <span>Date</span>
        <span class="is-on">Place</span>
        <span>People</span>
        <span>Event</span>
        <span>Folder</span>
        <span>Source</span>
      </span>
    </div>
  </div>

  <div class="mk-facet-row">
    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Facets for</div>
      <div class="mk-scope-box">
        <span class="is-on">In view 525</span>
        <span>All 67,920</span>
      </div>
    </div>

    <div class="mk-facet-col">
      <div class="mk-facet-lbl">When</div>
      <div class="mk-hist" aria-hidden="true">
        <span style="height:26%"></span>
        <span style="height:44%"></span>
        <span style="height:68%"></span>
        <span style="height:52%"></span>
        <span style="height:92%"></span>
        <span style="height:78%"></span>
      </div>
      <div class="mk-hist-lbl"><span>&#8217;14</span><span>&#8217;18</span><span>&#8217;22</span><span>&#8217;26</span></div>
    </div>

    <div class="mk-facet-col">
      <div class="mk-facet-lbl">People</div>
      <div class="mk-people-mini">
        <div>${avatarPhoto('/img/scotland/avatar-jonas.webp', false, 28)}<span>Jonas</span><em>42</em></div>
        <div>${avatarPhoto('/img/scotland/avatar-ida.webp', false, 28)}<span>Ida</span><em>38</em></div>
        <div>${avatarMedallion('M', '#dfcbc0', false, 28)}<span>Maria</span><em>24</em></div>
        <div>${avatarMedallion('S', '#e5d4c5', false, 28)}<span>Sofie</span><em>19</em></div>
      </div>
    </div>

    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Places</div>
      <div class="mk-mini-map">
        <svg viewBox="0 0 120 58" aria-hidden="true">
          <rect width="120" height="58" rx="6" fill="#cddfe8"/>
          <path d="M 16 58 L 22 36 L 14 18 L 28 8 L 44 12 L 42 28 L 52 58 Z" fill="#d8e9d2"/>
          <path d="M 88 0 L 120 0 L 120 58 L 96 58 L 92 26 Z" fill="#d8e9d2"/>
          <path d="M 38 42 L 106 20" stroke="#6c5d49" stroke-width="0.9" stroke-dasharray="2 2"/>
          <circle cx="32" cy="18" r="3.5" fill="#8b6226" stroke="#fffdf8" stroke-width="1"/>
          <circle cx="38" cy="42" r="4" fill="#8b6226" stroke="#fffdf8" stroke-width="1"/>
          <text x="45" y="45" font-size="6.8" fill="#3a3026" font-family="Inter,sans-serif">Edinburgh</text>
          <text x="39" y="21" font-size="6.8" fill="#3a3026" font-family="Inter,sans-serif">Highlands</text>
        </svg>
      </div>
    </div>

    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Events</div>
      <div class="mk-ev-mini">
        <div class="mk-ev-card"><img src="/img/scotland/02-edinburgh-castle.webp" width="720" height="480" alt="" loading="lazy"><span>UK &amp; Sweden</span></div>
        <div class="mk-ev-card"><img src="/img/scotland/07-cawdor-castle.webp" width="720" height="480" alt="" loading="lazy"><span>Cawdor</span></div>
      </div>
    </div>

    <div class="mk-facet-col mk-facet-seen">
      <div class="mk-facet-lbl">Seen</div>
      <div class="mk-tag-cloud">
        <span>Castle <em>42</em></span>
        <span>Highlands <em>38</em></span>
        <span>Loch <em>24</em></span>
        <span>Coast <em>18</em></span>
      </div>
    </div>

    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Colors</div>
      <div class="mk-color-facet">
        <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
          <path d="M22 22 L22 4 A18 18 0 0 1 38 14 Z" fill="#c9b496"/>
          <path d="M22 22 L38 14 A18 18 0 0 1 36 33 Z" fill="#6f899c"/>
          <path d="M22 22 L36 33 A18 18 0 0 1 16 39 Z" fill="#59745d"/>
          <path d="M22 22 L16 39 A18 18 0 0 1 6 24 Z" fill="#a86245"/>
          <path d="M22 22 L6 24 A18 18 0 0 1 22 4 Z" fill="#ded7ca"/>
          <circle cx="22" cy="22" r="6" fill="#fffdf8"/>
        </svg>
        <div class="mk-swatches">
          <span><i style="background:#c9b496"></i>Sandstone</span>
          <span><i style="background:#6f899c"></i>Slate</span>
          <span><i style="background:#59745d"></i>Heather</span>
          <span><i style="background:#a86245"></i>Amber</span>
        </div>
      </div>
    </div>
  </div>

  <div class="mk-facet-row mk-facet-row-2">
    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Weather</div>
      <div class="mk-cap-tiles">
        <span><b>398</b><small>Clear</small></span>
        <span><b>127</b><small>Cloudy</small></span>
      </div>
    </div>
    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Capture</div>
      <div class="mk-cap-tiles">
        <span><b>48</b><small>Live</small></span>
        <span><b>34</b><small>2&#215; Zoom</small></span>
        <span><b>22</b><small>Portrait</small></span>
        <span><b>8</b><small>Pano</small></span>
      </div>
    </div>
    <div class="mk-facet-col">
      <div class="mk-facet-lbl">Sources</div>
      <div class="mk-src-bars">
        <span style="flex:380">Phone <em>380</em></span>
        <span style="flex:145">Camera <em>145</em></span>
      </div>
    </div>
  </div>

  <div class="mk-facet-preview">
    <div class="mk-facet-preview-head">
      <strong>United Kingdom and Sweden</strong>
      <span>525 photos</span>
    </div>
    <div class="mk-strip mk-strip-4">
      <div class="mk-tile mk-tile-stack">
        <img src="/img/scotland/02-edinburgh-castle.webp" width="720" height="480" alt="" loading="lazy">
        <span class="mk-badge-white">&#215;4</span>
      </div>
      <div class="mk-tile">
        <img src="/img/scotland/08-cawdor-garden.webp" width="720" height="480" alt="" loading="lazy">
      </div>
      <div class="mk-tile mk-tile-stack">
        <img src="/img/scotland/06-nethy-bridge.webp" width="720" height="480" alt="" loading="lazy">
        <span class="mk-badge-white">&#215;3</span>
      </div>
      <div class="mk-tile">
        <img src="/img/scotland/09-highland-loch.webp" width="720" height="480" alt="" loading="lazy">
      </div>
    </div>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 6. Conflicting Date Candidates Cross-Checked by Age (mockMetadataSources)
// ---------------------------------------------------------------------------
export function mockMetadataSources() {
  return `<div class="mk-window mk-meta" role="img" aria-label="Minnex Photos Metadata sources inspector showing three conflicting date candidates cross-checked against Ingrid's apparent age">
  <div class="mk-meta-head">
    <span class="mk-serif-md">Metadata sources</span>
    <span class="mk-muted-xs">Taken</span>
  </div>
  <div class="mk-meta-chosen-date">Sun 15 Jun 1958, 12:00</div>
  <div class="mk-muted-sm" style="margin-bottom:12px;">Found 3 date candidates across copies, and not all of them agree.</div>

  <div class="mk-meta-rows">
    <div class="mk-meta-row is-chosen">
      <div class="mk-meta-main">
        <div class="mk-meta-top">
          <strong>Sun 15 Jun 1958, 12:00</strong>
          <span class="mk-meta-pill-win">Chosen</span>
          <span class="mk-meta-pill-ok">Matches Ingrid&#8217;s age (~5 yrs)</span>
        </div>
        <div class="mk-meta-sub">Camera &amp; scan tag in the file &#183; <code>ExifIFD:DateTimeOriginal</code></div>
      </div>
    </div>

    <div class="mk-meta-row">
      <div class="mk-meta-main">
        <div class="mk-meta-top">
          <strong>Sat 15 Jun 2024, 12:00</strong>
          <span class="mk-meta-pill-warn">Disagrees with Ingrid&#8217;s age (looks ~5, would be 71)</span>
        </div>
        <div class="mk-meta-sub">App metadata tag on resized copy &#183; <code>XMP-exif:DateTimeOriginal</code></div>
      </div>
      <span class="mk-pill-outline">Use this date</span>
    </div>

    <div class="mk-meta-row">
      <div class="mk-meta-main">
        <div class="mk-meta-top">
          <strong>Thu 11 Apr 2024, 20:26</strong>
          <span class="mk-meta-pill-warn">File date &#183; Disagrees with Ingrid&#8217;s age</span>
        </div>
        <div class="mk-meta-sub">File date on backup drive &#183; <code>filesystem:modified</code></div>
      </div>
      <span class="mk-pill-outline">Use this date</span>
    </div>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 7. Standalone Homes Timeline — Where You Have Lived (mockHomesTimeline)
// ---------------------------------------------------------------------------
export function mockHomesTimeline() {
  return `<div class="mk-window mk-homes" role="img" aria-label="Where you have lived timeline showing homes and cabins across decades from 1980 to present with returning stays and overlapping eras">
  <div class="mk-homes-head">
    <div>
      <div class="mk-serif-lg">Where you have lived</div>
      <div class="mk-muted-xs">Homes and cabins across decades separate everyday photos from trips.</div>
    </div>
    <span class="mk-pill-outline">+ Add a place</span>
  </div>

  <div class="mk-homes-chart">
    <div class="mk-homes-axis">
      <span></span>
      <div class="mk-homes-years">
        <span>1980</span>
        <span>1990</span>
        <span>2000</span>
        <span>2010</span>
        <span>2020</span>
        <span>Now</span>
      </div>
      <span class="mk-homes-col-cnt">Photos</span>
    </div>

    <div class="mk-homes-row">
      <div class="mk-homes-place">
        <strong>Fjellveien 12</strong>
        <span>Bergen &#183; Maren, Henrik, Maria</span>
      </div>
      <div class="mk-homes-track">
        <div class="mk-homes-bar mk-hbar-terracotta" style="left:2%;width:39%;"><span>1981&#8211;99 &#183; 18y</span></div>
        <div class="mk-homes-bar mk-hbar-terracotta" style="left:52%;width:10%;"><span>4y</span></div>
      </div>
      <div class="mk-homes-cnt">418</div>
    </div>

    <div class="mk-homes-row">
      <div class="mk-homes-place">
        <strong>Sj&#248;hytta <em class="mk-cabin-pill">Cabin</em></strong>
        <span>Hardanger &#183; summers &amp; holidays</span>
      </div>
      <div class="mk-homes-track">
        <div class="mk-homes-bar mk-hbar-teal" style="left:17%;width:83%;"><span>1988&#8211;Present &#183; 38y</span></div>
      </div>
      <div class="mk-homes-cnt">612</div>
    </div>

    <div class="mk-homes-row">
      <div class="mk-homes-place">
        <strong>Parkveien 4</strong>
        <span>Oslo &#183; studies &amp; first flat</span>
      </div>
      <div class="mk-homes-track">
        <div class="mk-homes-bar mk-hbar-slate" style="left:41%;width:11%;"><span>5y</span></div>
        <div class="mk-homes-bar mk-hbar-slate" style="left:62%;width:17%;"><span>8y</span></div>
      </div>
      <div class="mk-homes-cnt">940</div>
    </div>

    <div class="mk-homes-row">
      <div class="mk-homes-place">
        <strong>Strandveien 22</strong>
        <span>Troms&#248; &#183; Ida, Sofie, Lukas</span>
      </div>
      <div class="mk-homes-track">
        <div class="mk-homes-bar mk-hbar-plum" style="left:79%;width:21%;"><span>10y</span></div>
      </div>
      <div class="mk-homes-cnt">2,140</div>
    </div>
  </div>

  <div class="mk-homes-foot">
    <span>4 places &#183; 1981&#8211;Present</span>
    <span>Trips detected automatically away from home</span>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// 8. Face Naming Dialog with 5 Smart Auto-Suggestions (mockFaceNaming)
// ---------------------------------------------------------------------------
export function mockFaceNaming() {
  return `<div class="mk-window mk-face-naming" role="img" aria-label="Who is in this photo dialog showing three detected faces and five ranked auto-suggestions based on trip, co-occurrence, family, and circles">
  <div class="mk-fn-head">
    <div class="mk-serif-md">Who is in this photo?</div>
    <span class="mk-muted-xs">3 faces &#183; 1 named</span>
  </div>

  <div class="mk-fn-grid">
    <div class="mk-fn-sidebar">
      <div class="mk-fn-prompt">Face 2 of 3</div>
      <div class="mk-fn-input">Type a name&#8230;</div>
      <div class="mk-fn-sub">Suggested matches</div>
      <div class="mk-fn-sugs">
        <div class="mk-fn-sug is-top">
          ${avatarMedallion('N', '#e5d4c5', false, 26)}
          <div class="mk-fn-sug-meta">
            <strong>Nora</strong>
            <span>Likely &#183; same trip</span>
          </div>
          <span class="mk-fn-key">&#8629;</span>
        </div>
        <div class="mk-fn-sug">
          ${avatarMedallion('M', '#dfcbc0', false, 26)}
          <div class="mk-fn-sug-meta">
            <strong>Maria</strong>
            <span>Often with Erik</span>
          </div>
        </div>
        <div class="mk-fn-sug">
          ${avatarPhoto('/img/scotland/avatar-ida.webp', false, 26)}
          <div class="mk-fn-sug-meta">
            <strong>Ida</strong>
            <span>Alpine Club</span>
          </div>
        </div>
        <div class="mk-fn-sug">
          ${avatarMedallion('S', '#d8e0d8', false, 26)}
          <div class="mk-fn-sug-meta">
            <strong>Sofie</strong>
            <span>Family</span>
          </div>
        </div>
        <div class="mk-fn-sug">
          ${avatarMedallion('M', '#e3d5be', false, 26)}
          <div class="mk-fn-sug-meta">
            <strong>Maren</strong>
            <span>Family</span>
          </div>
        </div>
      </div>
      <div class="mk-fn-actions">
        <span>Ignore</span>
        <span>Not a face</span>
        <span>Skip</span>
      </div>
    </div>

    <div class="mk-fn-stage">
      <div class="mk-fn-photo">
        <img src="/img/friends-1100.webp" width="1100" height="733" alt="" loading="lazy">
        <div class="mk-fbox" style="left:40.5%;top:22.5%;width:13%;height:21%;">
          <span class="mk-fbox-lbl">1 &#183; Erik</span>
        </div>
        <div class="mk-fbox is-active" style="left:61.5%;top:22.5%;width:11.5%;height:20%;">
          <span class="mk-fbox-lbl">2 &#183; ?</span>
        </div>
        <div class="mk-fbox" style="left:78.5%;top:21.5%;width:11.5%;height:20.5%;">
          <span class="mk-fbox-lbl">3</span>
        </div>
      </div>
      <div class="mk-fn-context">
        <strong>Why Nora is top</strong>
        <span>Seen with Erik in 4 photos taken the same afternoon in Bergen.</span>
      </div>
      <div class="mk-fn-status">
        <span><strong>1</strong> Erik &#10003; &#183; <strong>2</strong> Naming&#8230; &#183; <strong>3</strong> Unassigned</span>
        <span class="mk-fn-undo">Undo</span>
      </div>
    </div>
  </div>
</div>`;
}
