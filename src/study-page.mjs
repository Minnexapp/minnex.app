// Public product page generator for Minnex Study (/study/).
// Matches the warm editorial parchment & espresso design language and /photos/ workflow craft,
// leading with Alexander's 330 BCE journey on the curved globe atlas, followed by the
// 12,000-year Historical World Atlas, Rulers, Royal Lineages, Parallel Reading, and Local Library.
import { layout, esc, brandApp } from './layout.mjs';
import { jsonLdStudySoftwareApp, jsonLdBreadcrumbs } from './seo.mjs';
import { minnexStudyTile } from './icons.mjs';

const B_STUDY = brandApp('study');
const B_PHOTOS = brandApp('photos');

const ICON_BOOK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>`;
const ICON_ARCHIVE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>`;

export function pageStudy(studyReleases = null) {
  const versionTag = studyReleases?.tag ? esc(studyReleases.tag) : '';
  const channelLabel =
    studyReleases && !studyReleases.prerelease && studyReleases.channel === 'stable'
      ? 'Release'
      : 'Beta';
  const heroPillText = versionTag ? `${channelLabel} &#183; ${versionTag}` : channelLabel;
  const downloadCtaLabel = versionTag ? `Download ${versionTag}` : 'Download';

  return layout({
    title: `Minnex Study (${channelLabel}) — Historical World Atlas, Rulers & Classic Works | Minnex`,
    description:
      'Explore 12,000 years of empires, rulers, royal lineages, literary journeys, and parallel primary texts offline on your own computer—with plain local Markdown notes and zero cloud accounts.',
    current: '/study/',
    canonicalPath: '/study/',
    ogTitle: `minnex.study (${channelLabel}) | 12,000-year historical atlas, rulers & classic works`,
    ogDescription:
      'Offline 12,000-year historical world atlas, multi-realm reigns, royal lineage graphs, parallel reading across scripts, and plain local study notes. Zero accounts, zero cloud.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey with multi-color highlights and study notes.',
    jsonLd: [
      jsonLdStudySoftwareApp(studyReleases, '/study/'),
      jsonLdBreadcrumbs([
        { label: 'Overview', href: '/' },
        { label: 'minnex.study', href: '/study/' },
      ]),
    ],
    body: `
<section class="hero hero-study">
  <div class="hero-app">
    ${minnexStudyTile(62, 'app-tile-svg app-tile-md-lg')}
    <div class="hero-app-meta">
      <span class="hero-app-name">${B_STUDY}</span>
      <div class="pills" style="margin-bottom:0;">
        <span class="pill pill-study pill-sm"><span class="pill-dot" aria-hidden="true"></span>${heroPillText}</span>
        <span class="pill pill-sm"><span class="pill-dot" aria-hidden="true"></span>macOS &#183; Windows &#183; Linux</span>
      </div>
    </div>
  </div>
  <h1>12,000 years of empires, rulers, lineages, and classic works&#8212;offline.</h1>
  <p class="lede">Trace historical journeys across era-accurate borders, follow reigns and royal family graphs, and read primary texts side by side in original scripts and translations&#8212;with zero accounts and zero cloud.</p>
  <div class="actions">
    <a class="btn btn-primary" href="/download/#minnex-study"><span>${downloadCtaLabel}</span></a>
    <a class="btn btn-secondary" href="/study/guides/"><span>Study guides</span></a>
    <a class="btn btn-secondary" href="/study/faq/"><span>Study FAQ</span></a>
  </div>
  <p class="hero-trust-line">Free &amp; open source &#183; No account required &#183; No subscriptions &#183; No tracking</p>

  <figure class="app-frame study-frame study-frame-wide study-hero-stage">
    <img
      src="/img/study/journey-alexander.webp"
      width="1440"
      height="900"
      decoding="async"
      alt="Minnex Study journey map of Alexander the Great from Arrian’s Anabasis on a curved globe atlas showing thirteen numbered stops from Thermopylae, Thrace, Cappadocia, Ephesus, Tyre, Alexandria, and Libya through Babylon, Pasargadae, Ecbatana, Hyrcania, and Bactra to the Indus over 330 BCE Achaemenid Empire, Nanda Empire, Yuezhi, and Kingdom of Kush borders"
    >
    <figcaption><strong>330 BCE &#183; Alexander&#8217;s campaign (Arrian&#8217;s <em>Anabasis</em>):</strong> Thirteen simplified numbered stops from Thermopylae and Alexandria through Babylon and Bactra to the Indus across era-accurate Achaemenid, Nanda, and Kush borders on the curved globe atlas.</figcaption>
  </figure>
</section>

<section class="section" id="workflows">
  <div class="section-head">
    <h2>Five ways ${B_STUDY} connects geography, dynasties, and primary texts</h2>
    <p>Move effortlessly from a world map century to an emperor&#8217;s borders, a royal family tree, an original-script passage, or a numbered journey across ancient realms&#8212;completely offline once your chosen packs are installed.</p>
  </div>

  <div class="showcase-list">
    <article class="feature-stacked" id="workflow-atlas">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">01 / 12,000-YEAR HISTORICAL WORLD ATLAS</span>
        <h3>Every continent across twelve millennia, crafted for offline exploration</h3>
        <p>Explore human history globally from roughly 10,000 BCE to today&#8212;treating Asia, Africa, Europe, the Americas, the Near East, and Oceania as equally first-class regions. Zoom from curved globe perspectives down into finely drawn borderlands, historical cities, and ancient sites without an internet connection.</p>
      </div>

      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/atlas-roman-globe.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study Historical World Atlas on a curved globe projection in 117 CE showing the Roman Empire highlighted across Roma, Carthago, Cadiz, Pergamum, Antiochia, Jerusalem, and Rhakotis alongside the Parthian Empire, Kushan Empire, and Kingdom of Kush, with a docked Roman Empire drawer listing 5,263,199 km² area, Trajan, and Hadrian"
        >
        <figcaption><strong>117 CE &#183; Roman Empire (5,263,199 km&#178;):</strong> Curved globe projection with offline borders, 1:10m coastlines, terrain relief, rivers, historical cities, neighboring empires, and direct ruler links to Trajan and Hadrian.</figcaption>
      </figure>

      <div class="schematic" style="margin-top:18px;" aria-label="Historical World Atlas layers and eras in Minnex Study">
        <div class="study-atlas-grid">
          <div class="study-atlas-card">
            <h4>Global polities &amp; borders</h4>
            <p>Offline historical territories from Cliopatria and OpenHistoricalMap let you inspect empires, kingdoms, confederations, and neighboring states across every century.</p>
          </div>
          <div class="study-atlas-card">
            <h4>1:10m coastlines, terrain &amp; rivers</h4>
            <p>Handcrafted water lines, coastal ripples, elevation relief, rivers, and graticule lines keep borders legible from continental scale down to individual valleys.</p>
          </div>
          <div class="study-atlas-card">
            <h4>Cities through time &amp; ancient sites</h4>
            <p>Layer 6,000 years of urban centers (Reba et al., 3700 BCE&#8211;2000 CE), Pleiades ancient places, and worldwide Wikidata landmarks straight onto the era you are studying.</p>
          </div>
          <div class="study-atlas-card">
            <h4>Custom saved map areas</h4>
            <p>Bookmark favorite regions, centuries, and layer setups inside your local workspace so you can jump straight back to the Mediterranean, Silk Road, or Mesoamerica anytime.</p>
          </div>
        </div>
        <div class="study-era-bar" aria-label="Historical era presets">
          <span class="study-era-label">Era jumps</span>
          <span class="study-era-chip">10,000 BCE &#183; Early worlds</span>
          <span class="study-era-chip">Bronze Age</span>
          <span class="study-era-chip">Maurya &amp; Han</span>
          <span class="study-era-chip">Rome &amp; Han</span>
          <span class="study-era-chip">Tang world</span>
          <span class="study-era-chip">Mongol century</span>
          <span class="study-era-chip">Inca &amp; Aztec</span>
          <span class="study-era-chip">Age of empires</span>
          <span class="study-era-chip">Today</span>
        </div>
      </div>

      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/historical-atlas/">Read the Historical Atlas guide &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-reigns">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">02 / FOLLOW REIGNS ACROSS SHIFTING BORDERS</span>
        <h3>Watch empires expand, merge in personal union, and pass from ruler to ruler</h3>
        <p>Select any sovereign to enter <strong>Reign Mode</strong>: highlight every territory they governed simultaneously across multi-snapshot border changes, inspect neighboring powers, and step directly through predecessors and successors along the Reign timeline.</p>
      </div>
      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/reign-non-europe.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study Reign Mode for Akbar of the Mughal Empire in 1595 CE across South and Central Asia alongside the Safavid Dynasty, Tibet, Gorkha Kingdom, and Eastern Moghulistan, showing Humayun and Jahangir I succession buttons, seven border snapshot dots along the Reign timeline, birthplace Umarkot Fort, death place Fatehpur Sikri, and docked ruler details"
        >
        <figcaption><strong>Reign Mode &#183; Akbar (1556&#8211;1605 CE):</strong> Track the Mughal Empire across seven border snapshots (+2.3 million km&#178; of expansion), step to Humayun or Jahangir I, and inspect neighboring Asian powers.</figcaption>
      </figure>
      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/rulers-and-lineages/">Read the Rulers &amp; Lineages guide &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-lineage">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">03 / ROYAL LINEAGES, DESCENT &amp; FAMILY GRAPHS</span>
        <h3>Untangle dynasties, marriages, and succession in an interactive graph</h3>
        <p>Switch seamlessly between <strong>Succession</strong>, <strong>Descent</strong>, and <strong>Family</strong> graphs with spring-organized layouts that reveal cross-dynasty connections across generations. Inspect parents, spouses, children, and reign dates in the detail drawer&#8212;then jump straight to <strong>Explore reign on map</strong> in a single click.</p>
      </div>
      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/lineage-rulers.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study Lineage Family graph centered on Augustus across five generations linking Julius Caesar, Gaius Octavius, Atia, Scribonia, Livia, Julia the Elder, Tiberius, Gaius Caesar, Lucius Caesar, and Agrippa Postumus, alongside the Augustus drawer with Explore reign on map, parents, partners, children, and siblings"
        >
        <figcaption><strong>Lineage &#183; Augustus &amp; the Julio-Claudian dynasty:</strong> Browse five generations across Succession, Descent, and Family graphs and jump directly to <em>Explore reign on map</em>.</figcaption>
      </figure>
      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/rulers-and-lineages/#lineage-graphs">Explore Succession, Descent &amp; Family graphs &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-reading">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">04 / PARALLEL READING &amp; LITERARY JOURNEYS</span>
        <h3>Compare original scripts and translations side by side, linked to live journeys</h3>
        <p>Read primary works in original scripts&#8212;Ancient Greek, Old Norse, Icelandic, Latin, and more&#8212;right beside translations with synchronized scrolling, multi-color passage highlights, and docked Markdown study notes. Verified names packs underline people, places, events, and groups directly in the text; clicking any name surfaces cross-book appearances, jumps to the matching century on the atlas, or plots numbered routes (<code>1&#160;&#8594;&#160;2&#160;&#8594;&#160;3&#8230;</code>) with a one-click full-route toggle like Alexander&#8217;s campaign above.</p>
      </div>
      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/reading-odyssey-light.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study parallel reading view of Homer’s Odyssey Book 1 with Ancient Greek on the left, Murray’s English translation in the center, and a docked Odyssey, Book 1 study note on the right, showing amber, moss green, dusty rose, and sky blue passage highlights paired with color-coded study notes, linked entity chips, and dotted underlines for Troy, Hyperion, Zeus, Odysseus, Calypso, Ithaca, Poseidon, and Ethiopians across both scripts"
        >
        <figcaption><strong>Parallel reading &#183; Homer&#8217;s <em>Odyssey</em> (Book 1):</strong> Ancient Greek beside Murray&#8217;s English translation with multi-color passage highlights, live entity underlining, and docked color-coded study notes linked to passages and places.</figcaption>
      </figure>
      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/parallel-reading-and-journeys/">Read the Parallel Reading &amp; Journeys guide &#8594;</a>
        <a class="text-link" href="/study/guides/parallel-reading-and-journeys/#literary-journeys">How journeys connect text and geography &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-library">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">05 / PRIVATE LOCAL LIBRARY, NOTES &amp; VERIFIED OPEN PACKS</span>
        <h3>Keep plain local Markdown notes, install only the packs you want, and automate locally</h3>
        <p>Your highlights, collections, study lists, saved map areas, and Markdown notes live in <code>~/Minnex/Study</code> alongside open SQLite state. Build your shelf selectively from verified public-domain works and open datasets&#8212;each checked with pinned SHA-256 hashes&#8212;and script your library through the built-in CLI, loopback HTTP API, and local MCP server.</p>
      </div>

      <div class="schematic" aria-label="Local workspace versus verified open-source packs in Minnex Study">
        <div class="boundary-grid">
          <div class="boundary-col">
            <div class="schematic-node-head">
              <div class="schematic-icon">${ICON_BOOK}</div>
              <div>
                <div class="schematic-eyebrow">Local workspace &#183; ~/Minnex/Study</div>
                <h3>Your notes, library &amp; local tools</h3>
              </div>
            </div>
            <p>Everything you write, highlight, and bookmark stays in open local files on your own computer.</p>
            <div class="boundary-items">
              <div class="boundary-row">
                <strong>Plain Markdown notes &amp; SQLite state</strong>
                <span>Notes, highlights, collections, study lists, reading progress, and saved map areas live in <code>~/Minnex/Study</code>&#8212;inspectable and easy to back up with any tool.</span>
              </div>
              <div class="boundary-row">
                <strong>Built-in CLI, HTTP API &amp; local MCP</strong>
                <span>Query corpora, places, reigns, and notes from scripts or local assistants over authenticated loopback (<code>127.0.0.1</code>) via <code>minnex-study call</code> and <code>minnex-study mcp</code>.</span>
              </div>
              <div class="boundary-row">
                <strong>Zero accounts, zero cloud lock-in</strong>
                <span>Uninstall the app or swap packs anytime without ever touching your personal notes folder.</span>
              </div>
            </div>
          </div>

          <div class="boundary-col">
            <div class="schematic-node-head">
              <div class="schematic-icon">${ICON_ARCHIVE}</div>
              <div>
                <div class="schematic-eyebrow">Selective installs &#183; SHA-256 verified</div>
                <h3>Open public-domain &amp; CC packs</h3>
              </div>
            </div>
            <p>Install only the books and map layers you want; every pack shows its exact publisher, byte size, and license in Library.</p>
            <div class="boundary-items">
              <div class="boundary-row">
                <strong>250+ public-domain works &amp; names packs</strong>
                <span>Classical epics, histories, Norse and Icelandic sagas, chronicles, travel accounts, historical novels, and optional public-domain scriptures&#8212;paired with TEI P5 / Linked Places names packs.</span>
              </div>
              <div class="boundary-row">
                <strong>Authentic open atlas &amp; lineage datasets</strong>
                <span>Natural Earth (Public Domain), Cliopatria (CC BY 4.0), OpenHistoricalMap (CC0), Pleiades (CC BY), Reba et al. cities (CC BY 4.0), and Wikidata realms &amp; lineages (CC0 1.0).</span>
              </div>
              <div class="boundary-row">
                <strong>Strict opt-in online previews</strong>
                <span>Optional Wikipedia, Wikidata, Pleiades, and Seshat previews plus live terrain/OHM overlays can be switched off completely in Settings for air-gapped offline study.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/library-notes-and-packs/">Read the Library, Notes &amp; Packs guide &#8594;</a>
      </div>
    </article>
  </div>
</section>

<section class="section" id="study-pillars">
  <div class="section-head">
    <h2>Built for deep historical study without cloud lock-in</h2>
    <p>Every part of ${B_STUDY} follows the same local-first architecture and honest open-data contract as ${B_PHOTOS}.</p>
  </div>
  <div class="pillar-grid">
    <article class="pillar-card">
      <h3>12,000 years completely offline</h3>
      <p>Once your chosen atlas layers and books are installed, global maps, reigns, lineages, journeys, and parallel reading work with zero internet connection.</p>
    </article>
    <article class="pillar-card">
      <h3>Rulers, personal unions &amp; dynasties</h3>
      <p>Follow shifting borders across a monarch&#8217;s reign and trace Succession, Descent, and Family graphs linked straight back to the map.</p>
    </article>
    <article class="pillar-card">
      <h3>Parallel reading across scripts</h3>
      <p>Compare Ancient Greek, Old Norse, Icelandic, Norwegian, Latin, and English side by side with inline entity highlighting and cross-book links.</p>
    </article>
    <article class="pillar-card">
      <h3>Verified SHA-256 open packs</h3>
      <p>Every book, names pack, and historical dataset pins its publisher, upstream license, byte size, and SHA-256 checksum before download.</p>
    </article>
    <article class="pillar-card">
      <h3>Plain Markdown notes &amp; SQLite</h3>
      <p>Highlights, collections, reading lists, and notes stay in plain Markdown and open SQLite inside <code>~/Minnex/Study</code>.</p>
    </article>
    <article class="pillar-card">
      <h3>Local CLI, HTTP API &amp; MCP</h3>
      <p>Connect scripts and local assistants over authenticated loopback, backed by AGPL-3.0-or-later open-source code on macOS, Windows, and Linux.</p>
    </article>
  </div>
</section>

<section class="section" id="beta-status">
  <div class="guide-future-band">
    <div>
      <div class="pills" style="margin-bottom:12px;">
        <span class="pill pill-study"><span class="pill-dot" aria-hidden="true"></span>${B_STUDY} &#183; ${heroPillText}</span>
      </div>
      <h2>Practical guides, FAQ &amp; Beta downloads</h2>
      <p>${B_STUDY} follows the same open-source Beta release model as ${B_PHOTOS}&#8212;desktop builds for macOS, Windows, and Linux with open public-domain packs and zero cloud accounts. Explore the four deep feature guides, check the FAQ, or head to Downloads.</p>
    </div>
    <div class="section-links" style="margin-top:0;">
      <a class="text-link" href="/download/#minnex-study">Download ${B_STUDY}${versionTag ? ` ${versionTag}` : ''} &#8594;</a>
      <a class="text-link" href="/study/guides/">${B_STUDY} guides &#8594;</a>
      <a class="text-link" href="/study/faq/">${B_STUDY} FAQ &#8594;</a>
      <a class="text-link" href="/privacy/">Privacy &amp; Data &#8594;</a>
      <a class="text-link" href="/photos/">Explore ${B_PHOTOS} &#8594;</a>
    </div>
  </div>
</section>
`,
  });
}
