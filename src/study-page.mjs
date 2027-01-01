// Public page generator for Minnex Study (/study/).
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
    title: `Minnex Study (${channelLabel}) — Historical World Atlas, Royal Lineages & Classic Works | Minnex`,
    description:
      'Desktop software combining a 12,000-year historical world atlas, ruler reigns, royal lineage graphs, parallel reading across scripts, mapped journeys from 254 public-domain works, and local Markdown notes.',
    current: '/study/',
    canonicalPath: '/study/',
    ogTitle: `minnex.study (${channelLabel}) | Historical world atlas, royal lineages & classic works`,
    ogDescription:
      'Historical borders from 10,000 BCE to today, ruler reigns, royal lineage graphs, parallel reading across scripts, mapped journeys, and local Markdown notes.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading Historical atlas, royal lineages, and classic works, with screenshots of Alexander’s 324 BCE journey, a royal lineage graph, and Homer’s Odyssey in Ancient Greek and English.',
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
  <h1>Historical world atlas, royal lineages, and classic works.</h1>
  <p class="lede">${B_STUDY} combines a 12,000-year historical world atlas, ruler reigns, royal lineage graphs, parallel reading across languages, and mapped journeys from 254 public-domain works, with local Markdown notes in <code>~/Minnex/Study</code>.</p>
  <div class="actions">
    <a class="btn btn-primary" href="/download/#minnex-study"><span>${downloadCtaLabel}</span></a>
    <a class="btn btn-secondary" href="/study/guides/"><span>Study guides</span></a>
    <a class="btn btn-secondary" href="/study/faq/"><span>Study FAQ</span></a>
  </div>
  <p class="hero-trust-line">Free &amp; open source &#183; Local files &#183; No account required</p>

  <figure class="app-frame study-frame study-frame-wide study-hero-stage">
    <img
      src="/img/study/journey-alexander.webp"
      width="1440"
      height="900"
      decoding="async"
      alt="Minnex Study journey map of Alexander the Great from Arrian’s Anabasis showing thirteen numbered stops from Peloponnesus, Amphipolis, and Ephesus through Myriandrus, Gaza, Libya, Arbela, Babylon, Pasargadae, Ecbatana, Hyrcania, and Bactra to the Indus over 324 BCE Macedonian Empire, Kingdom of Armenia, Carthage, Etruscans, Scythia, Yuezhi, and Kingdom of Kush borders"
    >
    <figcaption><strong>324 BCE &#183; Alexander&#8217;s campaign (Arrian&#8217;s <em>Anabasis</em>):</strong> Thirteen numbered stops from Peloponnesus, Amphipolis, and Ephesus through Myriandrus, Gaza, Libya, Arbela, Babylon, Pasargadae, Ecbatana, Hyrcania, and Bactra to the Indus over 324 BCE Macedonian Empire, Kingdom of Armenia, Yuezhi, and Kingdom of Kush borders.</figcaption>
  </figure>
</section>

<section class="section" id="workflows">
  <div class="section-head">
    <h2>How ${B_STUDY} connects maps, dynasties, and texts</h2>
    <p>The atlas, rulers, lineage graphs, parallel texts, and notes share the same underlying places and people, letting you move between a passage, a map period, and a dynasty as you read.</p>
  </div>

  <div class="showcase-list">
    <article class="feature-stacked" id="workflow-atlas">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">01 / HISTORICAL WORLD ATLAS</span>
        <h3>Historical borders, cities, and terrain from 10,000 BCE to today</h3>
        <p>Browse historical borders, cities, terrain relief, and ancient sites across Asia, Africa, Europe, the Americas, the Near East, and Oceania from roughly 10,000 BCE to the present. Step year by year or jump between historical periods.</p>
      </div>

      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/atlas-roman-globe.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study Historical World Atlas in 117 CE showing the Roman Empire highlighted across Roma, Carthago, Cadiz, Pergamum, Antiochia, Jerusalem, and Rhakotis alongside the Parthian Empire, Kushan Empire, and Kingdom of Kush, with a side panel listing 5,263,199 km² area, Trajan, and Hadrian"
        >
        <figcaption><strong>117 CE &#183; Roman Empire (5,263,199 km&#178;):</strong> Historical borders, 1:10m coastlines, terrain relief, rivers, cities, neighboring states, and links to Trajan and Hadrian.</figcaption>
      </figure>

      <div class="schematic" style="margin-top:18px;" aria-label="Historical World Atlas layers and periods in Minnex Study">
        <div class="study-atlas-grid">
          <div class="study-atlas-card">
            <h4>Historical polities &amp; borders</h4>
            <p>Territories and neighboring states from Cliopatria and OpenHistoricalMap across every century on the timeline.</p>
          </div>
          <div class="study-atlas-card">
            <h4>Coastlines, rivers &amp; terrain</h4>
            <p>1:10m Natural Earth coastlines, lakes, and rivers, with optional terrain relief shading beneath historical borders.</p>
          </div>
          <div class="study-atlas-card">
            <h4>Cities, ancient sites &amp; period art</h4>
            <p>Historical cities (Reba et al., 3700 BCE&#8211;2000 CE), Pleiades ancient places, Wikidata landmarks, and period city and settlement illustrations.</p>
          </div>
          <div class="study-atlas-card">
            <h4>Saved map areas</h4>
            <p>Save regions with their coordinates, zoom level, year, and active layers in your workspace to return to them later.</p>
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
        <a class="text-link" href="/study/guides/historical-atlas/">Historical World Atlas guide &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-reigns">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">02 / RULERS &amp; REIGN MODE</span>
        <h3>Follow rulers across shifting borders and personal unions</h3>
        <p>Select any ruler to enter <strong>Reign Mode</strong>. The map highlights all territories they governed at the same time, including multiple kingdoms or duchies held in personal union. When borders changed during a reign, snapshot markers on the timeline step through each phase, and controls in the top bar move to predecessors and successors.</p>
      </div>
      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/reign-non-europe.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study Reign Mode for Akbar of the Mughal Empire in 1595 CE across South and Central Asia alongside the Safavid Dynasty, Tibet, Gorkha Kingdom, and Eastern Moghulistan, showing Humayun and Jahangir I succession buttons, seven border snapshot dots along the Reign timeline, birthplace Umarkot Fort, death place Fatehpur Sikri, and side panel details"
        >
        <figcaption><strong>Reign Mode &#183; Akbar (1556&#8211;1605 CE):</strong> Seven border snapshots across the Mughal Empire (+2.3 million km&#178;), links to Humayun and Jahangir I, and neighboring states in South and Central Asia.</figcaption>
      </figure>
      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/rulers-and-lineages/">Rulers &amp; Lineages guide &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-lineage">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">03 / ROYAL LINEAGES</span>
        <h3>Succession, descent, and family graphs</h3>
        <p>Switch between <strong>Succession</strong> (throne order across a polity or office), <strong>Descent</strong> (multi-generation parent-to-child trees), and <strong>Family</strong> (parents, spouses, siblings, children, and marriage ties across dynasties). Selecting a person opens their details and reign dates in the side panel, with a button to view their reign on the map.</p>
      </div>
      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/lineage-rulers.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study Lineage Family graph centered on Augustus across five generations distinguishing biological parents Gaius Octavius and Atia and biological daughter Julia the Elder from dashed adopted links to Julius Caesar, Tiberius, Gaius Caesar, Lucius Caesar, and Agrippa Postumus, alongside the Augustus side panel with Explore reign on map, parents, partners, children, and siblings"
        >
        <figcaption><strong>Lineage &#183; Augustus and the Julio-Claudian dynasty:</strong> Five generations in the Family view, distinguishing biological and adopted links, with the side panel and link to <em>Explore reign on map</em>.</figcaption>
      </figure>
      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/rulers-and-lineages/#lineage-graphs">Succession, Descent &amp; Family graphs &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-reading">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">04 / PARALLEL READING &amp; JOURNEYS</span>
        <h3>Parallel reading across scripts and mapped journeys</h3>
        <p>Open two or more editions of a work side by side with synchronized scrolling, including original scripts alongside translations: Homer&#8217;s <em>Odyssey</em> in Ancient Greek and English, <em>Beowulf</em> in Old English and English, and <em>Eir&#237;ks saga rau&#240;a</em> in Old Norse, Norwegian, and English. Add color-coded passage highlights and keep Markdown notes docked next to the text. Indexed names packs underline people, places, events, and groups; selecting a name lists appearances across installed works, opens that place on the map for the relevant period, or plots numbered routes (<code>1&#160;&#8594;&#160;2&#160;&#8594;&#160;3&#8230;</code>) with a toggle between simplified and full routes.</p>
      </div>
      <figure class="app-frame study-frame study-frame-wide">
        <img
          src="/img/study/reading-odyssey-light.webp"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Minnex Study parallel reading view of Homer’s Odyssey Book 1 with Ancient Greek on the left, Murray’s English translation in the center, and a docked study note on the right, showing colored passage highlights, linked entity chips, and underlined names for Troy, Hyperion, Zeus, Odysseus, Calypso, Ithaca, Poseidon, and Ethiopians"
        >
        <figcaption><strong>Parallel reading &#183; Homer&#8217;s <em>Odyssey</em> (Book 1):</strong> Ancient Greek beside Murray&#8217;s English translation, with color-coded highlights, underlined people and places, and docked study notes.</figcaption>
      </figure>
      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/parallel-reading-and-journeys/">Parallel Reading &amp; Journeys guide &#8594;</a>
        <a class="text-link" href="/study/guides/parallel-reading-and-journeys/#literary-journeys">How mapped journeys work &#8594;</a>
      </div>
    </article>

    <article class="feature-stacked" id="workflow-library">
      <div class="feature-copy" style="margin-bottom:22px;">
        <span class="workflow-step">05 / LIBRARY PACKS, NOTES &amp; TOOLS</span>
        <h3>Modular data packs, local Markdown notes, and CLI/MCP</h3>
        <p>Notes, highlights, collections, reading lists, and saved map areas are stored as Markdown and SQLite files in <code>~/Minnex/Study</code>. Choose which public-domain works and historical map layers to install from the in-app Library; packs are checked with SHA-256 checksums and can be removed later without affecting your notes.</p>
      </div>

      <div class="schematic" aria-label="Local workspace versus modular open-data packs in Minnex Study">
        <div class="boundary-grid">
          <div class="boundary-col">
            <div class="schematic-node-head">
              <div class="schematic-icon">${ICON_BOOK}</div>
              <div>
                <div class="schematic-eyebrow">Local workspace &#183; ~/Minnex/Study</div>
                <h3>Notes, workspace &amp; local interfaces</h3>
              </div>
            </div>
            <p>User data is stored in local files on your computer.</p>
            <div class="boundary-items">
              <div class="boundary-row">
                <strong>Markdown notes &amp; SQLite</strong>
                <span>Notes, highlights, collections, reading lists, reading progress, and saved map areas live in <code>~/Minnex/Study</code>.</span>
              </div>
              <div class="boundary-row">
                <strong>Separate from app binaries</strong>
                <span>Uninstalling the application or removing data packs leaves your notes folder untouched.</span>
              </div>
              <div class="boundary-row">
                <strong>CLI, HTTP API &amp; MCP</strong>
                <span>Query works, places, reigns, and notes from scripts or local tools over loopback (<code>127.0.0.1</code>) via <code>minnex-study call</code> and <code>minnex-study mcp</code>.</span>
              </div>
            </div>
          </div>

          <div class="boundary-col">
            <div class="schematic-node-head">
              <div class="schematic-icon">${ICON_ARCHIVE}</div>
              <div>
                <div class="schematic-eyebrow">In-app Library &#183; SHA-256 checked</div>
                <h3>Public-domain works &amp; open datasets</h3>
              </div>
            </div>
            <p>Install only the works and map layers you want. Library lists the publisher, file size, and license for each pack.</p>
            <div class="boundary-items">
              <div class="boundary-row">
                <strong>254 public-domain works &amp; names packs</strong>
                <span>Classical epics, ancient and medieval histories, Norse and Icelandic sagas, chronicles, travel accounts (such as Arrian&#8217;s <em>Anabasis of Alexander</em> and <em>Marco Polo</em>), historical novels, and public-domain editions of <em>The Bible</em>, paired with indexed people and places.</span>
              </div>
              <div class="boundary-row">
                <strong>Historical map &amp; lineage datasets</strong>
                <span>Natural Earth (Public Domain), Cliopatria (CC BY 4.0), OpenHistoricalMap (CC0), Pleiades (CC BY), Reba et al. historical cities (CC BY 4.0), period city and settlement art, and Wikidata realms and lineages (CC0 1.0).</span>
              </div>
              <div class="boundary-row">
                <strong>Optional online previews</strong>
                <span>Wikipedia, Wikidata, Pleiades, and Seshat previews, along with online terrain and OpenHistoricalMap overlays, can be turned off in Settings.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-links study-workflow-link">
        <a class="text-link" href="/study/guides/library-notes-and-packs/">Library Packs, Notes &amp; CLI/MCP guide &#8594;</a>
      </div>
    </article>
  </div>
</section>

<section class="section" id="beta-status">
  <div class="guide-future-band">
    <div>
      <div class="pills" style="margin-bottom:12px;">
        <span class="pill pill-study"><span class="pill-dot" aria-hidden="true"></span>${B_STUDY} &#183; ${heroPillText}</span>
      </div>
      <h2>Downloads, guides &amp; FAQ</h2>
      <p>Desktop Beta builds for macOS, Windows, and Linux are available on the Downloads page. See the four guides and FAQ for details on datasets, packs, local storage, and scripting.</p>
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
