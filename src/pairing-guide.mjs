// Illustrated per-OS Pairing & Firewall guide section for /guides/#pairing (HTML + clean Markdown mirror).
import { brandApp } from './layout.mjs';
import { SITE_ORIGIN } from './seo.mjs';

const B_PHOTOS = brandApp('photos');
const B_NODE = brandApp('node');

// Classic four-pane Windows Defender Firewall shield emblem for the Windows Security Alert mockup.
const WIN_FW_SHIELD = `<svg viewBox="0 0 36 42" width="32" height="37" aria-hidden="true">
  <path d="M18 1.5 3.5 6.8v11.8c0 9.8 6.1 18.2 14.5 21.4 8.4-3.2 14.5-11.6 14.5-21.4V6.8L18 1.5z" fill="#e6eef8" stroke="#4d79b3" stroke-width="1.5"/>
  <path d="M18 4.2 6.2 8.6v9.8c0 8.2 5 15.1 11.8 17.9V4.2z" fill="#2c73c7"/>
  <path d="M18 4.2v15.4h11.8V8.6L18 4.2z" fill="#6aa5e8"/>
  <path d="M18 19.6v16.7c6.8-2.8 11.8-9.7 11.8-16.7H18z" fill="#3a84d6"/>
  <path d="M18 19.6H6.2c.6 7.4 5.4 13.9 11.8 16.7V19.6z" fill="#1e5ca8"/>
  <path d="M18 4.2v32.1M6.2 19.6h23.6" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>
</svg>`;

const WIN_FW_SHIELD_MINI = `<svg viewBox="0 0 16 18" width="13" height="15" aria-hidden="true">
  <path d="M8 .8 1.6 3.2v5.1c0 4.3 2.7 8 6.4 9.3 3.7-1.3 6.4-5 6.4-9.3V3.2L8 .8z" fill="#2c73c7"/>
  <path d="M8 2v14.2M2.5 8.5h11" stroke="#fff" stroke-width="1.1" opacity="0.85"/>
</svg>`;

// Light-surface Minnex Photos tile icon for the macOS Local Network alert sheet mockup.
const MAC_APP_TILE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="54" height="54" class="mac-ln-icon" aria-hidden="true">
  <rect width="512" height="512" rx="116" fill="#f7f2e4"/>
  <rect x="6" y="6" width="500" height="500" rx="112" fill="none" stroke="rgba(42,33,24,0.16)" stroke-width="3"/>
  <g transform="translate(88 88) scale(14)">
    <circle cx="2.5" cy="16.4" r="0.62" fill="#2a2118"/>
    <path d="M2.5 16.4 L8.6 11.6 C11.4 9.6 11.6 6.6 8.6 6.6 C5.6 6.6 5.8 9.6 8.6 11.6 L12.2 15 L15 12.3 L21.5 16.7 V17.2 Q21.5 19.8 18.9 19.8 H5.1 Q2.5 19.8 2.5 17.2 V6.6 Q2.5 4 5.1 4 H18.9 Q21.5 4 21.5 6.6 V10.9" fill="none" stroke="#2a2118" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="21.5" cy="13.6" r="1.4" fill="#a9761b"/>
  </g>
</svg>`;

export function renderPairingSectionHtml() {
  return `
<section class="section pairing-section" id="pairing">
  <div class="section-head">
    <span class="kicker">Firewall &amp; Network Permissions</span>
    <h2>Pairing a phone or tablet (Firewall &amp; Network permissions)</h2>
    <p>When you turn on <strong>Library Sharing</strong> (or pair another computer in <strong>Compute Pool</strong>), your operating system asks once before allowing devices on your home Wi-Fi to reach Minnex. Here is what to click&#8212;and how to recover cleanly if you clicked <strong>Cancel</strong> or <strong>Don&#8217;t Allow</strong> by mistake.</p>
  </div>

  <div class="pairing-os-stack">
    <!-- Windows 11 / 10 -->
    <article class="pairing-os-card" id="pairing-windows">
      <div class="pairing-os-head">
        <div>
          <span class="pairing-os-badge">Windows 11 / 10</span>
          <h3>Click <strong>Allow</strong> (<em>Tillat</em>) on the left &#8212; not <strong>Cancel</strong> (<em>Avbryt</em>)</h3>
        </div>
      </div>

      <div class="pairing-os-split">
        <figure class="pairing-mockup-fig">
          <div class="win-fw-stage">
            <div class="win-fw-dialog" role="img" aria-label="Annotated Windows Security Alert firewall popup showing Private networks checked, with the Allow button on the left highlighted to click (Tillat in Norwegian) and the Cancel button on the right marked do not click (Avbryt in Norwegian)">
              <div class="win-fw-titlebar">
                <span class="win-fw-title">${WIN_FW_SHIELD_MINI}<span>Windows Security Alert</span></span>
                <span class="win-fw-close" aria-hidden="true">&#215;</span>
              </div>
              <div class="win-fw-body">
                <div class="win-fw-lead-row">
                  <div class="win-fw-shield">${WIN_FW_SHIELD}</div>
                  <div>
                    <div class="win-fw-heading">Windows Defender Firewall has blocked some features of this app</div>
                    <p class="win-fw-copy">Windows Defender Firewall has blocked some features of Minnex Photos on all public and private networks.</p>
                  </div>
                </div>
                <dl class="win-fw-details">
                  <div><dt>Name:</dt><dd>Minnex Photos</dd></div>
                  <div><dt>Publisher:</dt><dd>Unknown</dd></div>
                  <div><dt>Path:</dt><dd><code>C:\\Users\\…\\Minnex Photos.exe</code></dd></div>
                </dl>
                <div class="win-fw-prompt">Allow Minnex Photos to communicate on these networks:</div>
                <div class="win-fw-checks">
                  <div class="win-fw-check is-checked">
                    <span class="win-fw-box" aria-hidden="true">&#10003;</span>
                    <span><strong>Private networks</strong>, such as my home or work network</span>
                  </div>
                  <div class="win-fw-check">
                    <span class="win-fw-box" aria-hidden="true"></span>
                    <span>Public networks, such as those in airports and coffee shops</span>
                  </div>
                </div>
              </div>
              <div class="win-fw-foot">
                <div class="win-fw-btn-col">
                  <span class="win-fw-callout win-fw-callout-go">Click here &#183; Tillat</span>
                  <span class="win-fw-btn win-fw-btn-allow">Allow</span>
                </div>
                <div class="win-fw-btn-col">
                  <span class="win-fw-callout win-fw-callout-stop">Not this &#183; Avbryt</span>
                  <span class="win-fw-btn win-fw-btn-cancel">Cancel</span>
                </div>
              </div>
            </div>
          </div>
          <figcaption><strong>Windows Security Alert:</strong> Keep <strong>Private networks</strong> checked and click <strong>Allow</strong> (<em>Tillat</em> in Norwegian) on the <strong>left</strong>. Do not click <strong>Cancel</strong> (<em>Avbryt</em>) on the right.</figcaption>
        </figure>

        <div class="pairing-recovery">
          <h4>Clicked Cancel / Avbryt by mistake? How to fix it</h4>
          <p class="pairing-recovery-intro">Windows remembers a cancelled firewall prompt quietly, so phones on your Wi-Fi will time out until you re-allow Minnex:</p>
          <ol class="guide-steps pairing-steps">
            <li>
              <span class="guide-step-num" aria-hidden="true">01</span>
              <div class="guide-step-body">
                <strong>Open Windows Firewall app permissions</strong>
                <p>Open <strong>Start &#8594; Windows Security &#8594; Firewall &amp; network protection &#8594; Allow an app through firewall</strong>.</p>
              </div>
            </li>
            <li>
              <span class="guide-step-num" aria-hidden="true">02</span>
              <div class="guide-step-body">
                <strong>Enable Private access for Minnex</strong>
                <p>Click <strong>Change settings</strong>, find <strong>Minnex Photos</strong> (and <strong><code>minnex-node</code></strong> if listed), check <strong>Private</strong>, and click <strong>OK</strong>.</p>
              </div>
            </li>
            <li>
              <span class="guide-step-num" aria-hidden="true">03</span>
              <div class="guide-step-body">
                <strong>Confirm your home Wi-Fi is set to Private network</strong>
                <p>Open <strong>Settings &#8594; Network &amp; internet &#8594; Wi-Fi &#8594;</strong> your network properties and select <strong><em>Private network</em></strong>, not <em>Public</em>.</p>
              </div>
            </li>
            <li>
              <span class="guide-step-num" aria-hidden="true">04</span>
              <div class="guide-step-body">
                <strong>Try the Wi-Fi IP tab if <code>.local</code> does not load</strong>
                <p>If the <code>.local</code> address does not open on your phone, switch to the <strong>Wi-Fi IP (<code>192.168.x.x</code>)</strong> tab in Minnex Photos <strong>Settings &#8594; Library Sharing</strong> and scan the updated QR code.</p>
              </div>
            </li>
            <li>
              <span class="guide-step-num" aria-hidden="true">05</span>
              <div class="guide-step-body">
                <strong>Check for router AP / Client isolation (or use Tailscale)</strong>
                <p>Some home or ISP routers&#8212;and almost all Guest Wi-Fi networks&#8212;enable <strong>AP / Client isolation</strong>, which prevents phones from reaching computers on the same Wi-Fi. Move both devices to your main Wi-Fi, or use <a href="/photos/guides/sharing-and-remote/#tailscale-remote">Tailscale</a> to work around router isolation cleanly.</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </article>

    <!-- macOS -->
    <article class="pairing-os-card" id="pairing-macos">
      <div class="pairing-os-head">
        <div>
          <span class="pairing-os-badge">macOS</span>
          <h3>Allow <strong>Local Network</strong> access</h3>
        </div>
      </div>

      <div class="pairing-os-split pairing-os-split-mac">
        <figure class="pairing-mockup-fig">
          <div class="mac-ln-stage">
            <div class="mac-ln-dialog" role="img" aria-label="Annotated macOS Local Network permission prompt asking whether Minnex Photos may find and connect to devices on your local network, with Allow highlighted on the right and Don't Allow muted on the left">
              ${MAC_APP_TILE_SVG}
              <div class="mac-ln-title">&#8220;Minnex Photos&#8221; would like to find and connect to devices on your local network.</div>
              <p class="mac-ln-copy">This app will be able to discover and connect to devices on the networks you use.</p>
              <div class="mac-ln-actions">
                <div class="mac-ln-btn-col">
                  <span class="mac-ln-btn mac-ln-btn-deny">Don&#8217;t Allow</span>
                </div>
                <div class="mac-ln-btn-col">
                  <span class="mac-ln-btn mac-ln-btn-allow">Allow</span>
                  <span class="mac-ln-callout">Click Allow</span>
                </div>
              </div>
            </div>
          </div>
          <figcaption><strong>macOS Local Network prompt:</strong> Click <strong>Allow</strong> so phones and browsers on your home Wi-Fi can discover and reach your library.</figcaption>
        </figure>

        <div class="pairing-recovery">
          <h4>Clicked Don&#8217;t Allow by mistake? How to re-enable it</h4>
          <ol class="guide-steps pairing-steps">
            <li>
              <span class="guide-step-num" aria-hidden="true">01</span>
              <div class="guide-step-body">
                <strong>Turn Local Network back on in System Settings</strong>
                <p>Open <strong>System Settings &#8594; Privacy &amp; Security &#8594; Local Network</strong>, find <strong>Minnex Photos</strong> (and <strong>Minnex Node</strong> if listed), and switch the toggle <strong>On</strong>.</p>
              </div>
            </li>
            <li>
              <span class="guide-step-num" aria-hidden="true">02</span>
              <div class="guide-step-body">
                <strong>Check macOS Firewall if you turned it on</strong>
                <p>Under <strong>System Settings &#8594; Network &#8594; Firewall &#8594; Options&#8230;</strong>, make sure <strong>Minnex Photos</strong> is set to <em>Allow incoming connections</em>.</p>
              </div>
            </li>
            <li>
              <span class="guide-step-num" aria-hidden="true">03</span>
              <div class="guide-step-body">
                <strong>Fallback for <code>.local</code> or isolated Wi-Fi</strong>
                <p>If <code>.local</code> does not resolve on your phone, switch to the <strong>Wi-Fi IP (<code>192.168.x.x</code>)</strong> tab in Settings, or pair over <a href="/photos/guides/sharing-and-remote/#tailscale-remote">Tailscale</a> if your router isolates Wi-Fi clients.</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </article>

    <!-- Linux -->
    <article class="pairing-os-card pairing-os-linux" id="pairing-linux">
      <div class="pairing-os-head">
        <div>
          <span class="pairing-os-badge">Linux</span>
          <h3>Allowing the local pairing port in <code>ufw</code> or <code>firewalld</code></h3>
        </div>
      </div>
      <p class="pairing-linux-intro">Most Linux desktops allow LAN traffic out of the box. If you run a host firewall, set a fixed <strong>Gateway port</strong> under <strong>Settings &#8594; Library Sharing &#8594; Advanced&#8230;</strong> (for example <code>48200</code>) and allow it on your home network:</p>
      <div class="dl-cmd-grid">
        <div class="dl-cmd-card">
          <h4>Debian / Ubuntu (<code>ufw</code>)</h4>
          <pre><code># Allow your fixed Gateway port on your home LAN (example: 48200)
sudo ufw allow from 192.168.0.0/16 to any port 48200 proto tcp</code></pre>
        </div>
        <div class="dl-cmd-card">
          <h4>Fedora / RHEL (<code>firewalld</code>)</h4>
          <pre><code># Headless server package ships a built-in service:
sudo firewall-cmd --add-service=minnex-photos --permanent
# Or open a fixed desktop Gateway port (example: 48200):
sudo firewall-cmd --add-port=48200/tcp --permanent
sudo firewall-cmd --reload</code></pre>
        </div>
      </div>
      <p class="pairing-linux-note">Need full headless setup details? See the <a href="/photos/guides/headless-server/">Headless Linux Server Guide</a>, or pair over <a href="/photos/guides/sharing-and-remote/#tailscale-remote">Tailscale</a> to connect without opening LAN firewall ports. For step-by-step QR pairing with ${B_PHOTOS} or ${B_NODE}, see <a href="/photos/guides/sharing-and-remote/">Sharing with Phones, Family &amp; Tailscale</a>.</p>
    </article>
  </div>
</section>`;
}

export function renderPairingSectionMd() {
  return [
    '## Pairing a Phone or Tablet (Firewall & Network Permissions)',
    '',
    'When you turn on **Library Sharing** (or pair another computer in **Compute Pool**), your operating system asks once before allowing devices on your home Wi-Fi to reach Minnex.',
    '',
    '### Windows 11 / 10',
    '',
    'When the **Windows Security Alert** firewall popup appears, keep **Private networks** checked and click **Allow** (*Tillat* in Norwegian) on the **left**—do **not** click **Cancel** (*Avbryt*) on the right.',
    '',
    '**Clicked Cancel / Avbryt by mistake? How to fix it:**',
    '',
    '1. Open **Start → Windows Security → Firewall & network protection → Allow an app through firewall**.',
    '2. Click **Change settings**, find **Minnex Photos** (and **`minnex-node`** if listed), check **Private**, and click **OK**.',
    '3. Confirm your home Wi-Fi is set to **Private network** (**Settings → Network & internet → Wi-Fi →** network properties → *Private network*), not *Public*.',
    '4. If `.local` does not load on your phone, switch to the **Wi-Fi IP (`192.168.x.x`)** tab in Minnex Photos Settings.',
    `5. Some home or ISP routers (and Guest Wi-Fi networks) enable **AP / Client isolation**, which prevents phones from reaching computers on the same Wi-Fi—[Tailscale](${SITE_ORIGIN}/photos/guides/sharing-and-remote/#tailscale-remote) works around this cleanly.`,
    '',
    '### macOS',
    '',
    'Click **Allow** when macOS shows the **Local Network** permission prompt for Minnex Photos.',
    '',
    '- **Clicked Don’t Allow by mistake?** Open **System Settings → Privacy & Security → Local Network**, find **Minnex Photos** (and **Minnex Node** if listed), and switch the toggle **On**.',
    '- If macOS Firewall is enabled (**System Settings → Network → Firewall → Options…**), confirm **Minnex Photos** is set to *Allow incoming connections*.',
    '',
    '### Linux (`ufw` / `firewalld`)',
    '',
    'If you run a host firewall on Linux, set a fixed **Gateway port** under **Settings → Library Sharing → Advanced…** (for example `48200`) and allow that port on your home LAN:',
    '',
    '```bash',
    '# Debian / Ubuntu (ufw)',
    'sudo ufw allow from 192.168.0.0/16 to any port 48200 proto tcp',
    '',
    '# Fedora / RHEL (firewalld)',
    'sudo firewall-cmd --add-service=minnex-photos --permanent',
    '# Or for a custom desktop Gateway port:',
    'sudo firewall-cmd --add-port=48200/tcp --permanent',
    'sudo firewall-cmd --reload',
    '```',
    '',
    `See also [Sharing with Phones, Family & Tailscale](${SITE_ORIGIN}/photos/guides/sharing-and-remote/) and [Headless Linux Server Guide](${SITE_ORIGIN}/photos/guides/headless-server/).`,
    '',
  ].join('\n');
}
