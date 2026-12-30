// Single-source-of-truth content registry for all Minnex Guides, Hubs, and FAQs.
// Both HTML pages and clean .md mirrors (plus llms.txt, llms-full.txt, and FAQPage JSON-LD)
// render directly from these objects so human and machine-readable views stay 100% identical.

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Own your files on disk',
    detail:
      'Keep photos, videos, GPS timelines, and workouts as ordinary files in plain folders on local drives, external disks, or a NAS.',
  },
  {
    step: '02',
    title: 'Optional sync tools',
    detail:
      'Copy new files from phones, cameras, and watches automatically with standard local or open-source sync tools.',
  },
  {
    step: '03',
    title: 'Watched read-only folders',
    detail:
      'Point Minnex apps at the folders you already have. Original files stay untouched and never get moved or rewritten.',
  },
  {
    step: '04',
    title: 'Local library & optional sharing',
    detail:
      'Browse, organize, and search locally, share privately over your home network or Tailscale, or export a clean folder tree anytime.',
  },
];

export const GUIDE_APPS = [
  {
    id: 'photos',
    brand: 'photos',
    name: 'minnex.photos',
    heading: 'minnex.photos Guides',
    kicker: 'Photo & Video Library',
    hubPath: '/photos/guides/',
    hubMarkdownPath: '/photos/guides.md',
    faqPath: '/photos/faq/',
    summary:
      'Practical data-ownership guides for gathering, syncing, browsing, sharing, hosting, and backing up personal photo, video, GPS timeline, and workout archives on your own drives.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
  },
  {
    id: 'study',
    brand: 'study',
    name: 'minnex.study',
    heading: 'minnex.study Guides',
    kicker: 'Historical Atlas, Rulers & Reading · Beta',
    hubPath: '/study/guides/',
    hubMarkdownPath: '/study/guides.md',
    faqPath: '/study/faq/',
    summary:
      'Deep guides covering the 12,000-year offline historical world atlas, Reign Mode and royal lineage graphs, parallel reading across scripts with literary journeys, and plain local notes with SHA-256 verified open packs in {{study}}.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
  },
  {
    id: 'node',
    brand: 'node',
    name: 'minnex.node',
    heading: 'minnex.node Guides',
    kicker: 'Shared Local AI Engine',
    hubPath: '/node/',
    hubMarkdownPath: null,
    faqPath: '/faq/',
    summary:
      'Shared local AI and compute pooling across your own computers. Works with {{photos}} today and is built to serve upcoming Minnex apps as the suite grows.',
    ogImage: 'og-node.png',
    ogImageAlt:
      'minnex.node card showing local AI and offline vector maps with an encrypted LAN diagram connecting a laptop and a home GPU or server.',
  },
];

export const HUBS = {
  guides: {
    path: '/guides/',
    markdownPath: '/guides.md',
    title: 'Guides',
    pageTitle: 'Guides | Minnex',
    description:
      'Practical local-first guides for keeping your own photos, GPS timelines, workouts, and backups on local drives, plus setup guides for minnex.photos and minnex.node.',
    lede:
      'Every guide here is written as a standalone reference for keeping personal files in durable open formats on drives you control. {{photos}} and {{node}} read those ordinary folders read-only without locking your archive into a cloud service.',
    ogImage: 'og-home.png',
    ogImageAlt:
      'Minnex card reading A lifetime of photos. Finally together. Beside framed family prints, laughing friends, and Scottish Highland photographs on warm parchment.',
  },
  photosGuides: {
    path: '/photos/guides/',
    markdownPath: '/photos/guides.md',
    title: 'minnex.photos Guides',
    pageTitle: 'Minnex Photos Guides | Minnex',
    description:
      'Step-by-step guides for syncing phones, exporting Apple Photos with osxphotos, importing existing drives and Google Takeout, archiving GPS routes and workouts, sharing over LAN or Tailscale, running headless Linux servers, and exporting clean backups.',
    lede:
      'Start with the folders you already have on disk—no upfront reorganization required. Each guide below explains how to gather, sync, share, or back up your files in open formats, and how {{photos}} works with them read-only.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
  },
  studyGuides: {
    path: '/study/guides/',
    markdownPath: '/study/guides.md',
    title: 'minnex.study Guides',
    pageTitle: 'Minnex Study Guides | Minnex',
    description:
      'In-depth guides for Minnex Study covering the 12,000-year offline historical world atlas, multi-realm reigns and royal lineage graphs, parallel reading across original scripts and literary journeys, and verified open packs with plain local Markdown notes.',
    lede:
      'Explore how {{study}} unites twelve millennia of world geography, rulers and dynasties, parallel primary texts, journeys, and plain local Markdown notes on your own computer—completely offline once your chosen packs are installed.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
  },
};

export const GUIDES = [
  // -------------------------------------------------------------------------
  // 1. /photos/guides/phone-sync/
  // -------------------------------------------------------------------------
  {
    slug: 'phone-sync',
    app: 'photos',
    path: '/photos/guides/phone-sync/',
    markdownPath: '/photos/guides/phone-sync.md',
    category: 'Sync & Capture',
    shortTitle: 'Syncing Photos from iPhone & Android',
    title: 'Syncing Photos from iPhone & Android to Your Own Drives',
    pageTitle: 'Syncing Photos from iPhone & Android | Minnex Photos Guides',
    description:
      'How to copy photos and videos automatically from iPhone, Android, and dedicated cameras to your own computer or NAS using osxphotos, PhotoSync, Syncthing, Möbius Sync, FolderSync, or Nextcloud.',
    summary:
      'Get photos and videos off phones and camera cards onto your own drives automatically using standard tools, then watch those folders read-only.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    related: ['apple-photos', 'imports-and-archives', 'sharing-and-remote'],
    sections: [
      {
        id: 'any-layout-works',
        heading: 'Start with whatever folder layout you have',
        blocks: [
          {
            type: 'note',
            tone: 'tip',
            title: 'Any folder layout works',
            text: '{{photos}} reads ordinary folders strictly read-only in whatever structure they already have. You do not need to rename files, sort photos by year first, or remove duplicates before syncing. Any folder layout shown below is strictly an optional convention for keeping incoming syncs tidy.',
          },
          {
            type: 'p',
            text: 'Keeping your own copy of phone photos on a local drive or NAS frees your archive from recurring storage tiers and ensures every original HEIC, JPEG, RAW, Live Photo, and video remains readable decades from now. Because phones differ in how they expose camera rolls to background apps, the cleanest approach is to let a dedicated sync tool copy files into a regular folder on your computer or NAS, and let {{photos}} watch that folder.',
          },
        ],
      },
      {
        id: 'compare-tools',
        heading: 'Choosing a sync tool for your phone',
        blocks: [
          {
            type: 'p',
            text: 'Every tool below writes standard, unencrypted media files directly to your own disk or NAS share. Pick whichever matches your phone, computer, and existing setup:',
          },
          {
            type: 'table',
            headers: ['Tool', 'Platforms', 'How it copies files', 'Good fit when…'],
            rows: [
              [
                '**`osxphotos`**',
                'macOS (with iPhone synced via iCloud Photos or USB)',
                'Exports originals, edits, Live Photos, albums, favorites, faces, and sidecars incrementally from Apple Photos',
                'You already use iPhone + Mac and want Apple Photos albums, edits, and favorites preserved ([full guide](/photos/guides/apple-photos/))',
              ],
              [
                '**PhotoSync**',
                'iOS & Android → Mac, Windows, Linux, NAS (SMB, SFTP, WebDAV)',
                'Transfers full-resolution photos, videos, and Live Photos over Wi-Fi, on a schedule, or by geofence',
                'You want direct phone-to-NAS or phone-to-computer transfer without using iCloud or Google Photos at all',
              ],
              [
                '**Syncthing**',
                'Android → Mac, Windows, Linux, NAS',
                'Open-source peer-to-peer folder sync over local Wi-Fi or Tailscale with zero central server',
                'You use Android and want continuous, automatic syncing of `DCIM/Camera` straight to one or more computers',
              ],
              [
                '**Möbius Sync**',
                'iOS → Syncthing mesh',
                'Brings iOS photo library exports into an existing Syncthing peer network',
                'Your household already runs Syncthing across computers and NAS boxes and wants iPhones in the same workflow',
              ],
              [
                '**FolderSync**',
                'Android → SMB, SFTP, WebDAV, local NAS',
                'Scheduled or Wi-Fi/charging-triggered one-way upload to network shares',
                'You want Android to push camera folders straight to an SMB share on a home server or NAS',
              ],
              [
                '**Nextcloud Auto Upload**',
                'iOS & Android → Nextcloud server / desktop sync folder',
                'Uploads camera rolls automatically to your self-hosted Nextcloud instance',
                'You already run Nextcloud—point {{photos}} read-only at the synced folder or NAS mount on disk',
              ],
            ],
          },
        ],
      },
      {
        id: 'iphone-options',
        heading: 'iPhone workflows',
        blocks: [
          {
            type: 'h3',
            text: 'Option A: iPhone + Mac via Apple Photos and `osxphotos`',
          },
          {
            type: 'p',
            text: 'If your iPhone already syncs to a Mac (via iCloud Photos with **Download Originals to this Mac** enabled, or via cable import into Apple Photos), running `osxphotos export --update` on a schedule keeps a clean, incremental local copy on disk complete with albums, favorites, edits, Live Photo video clips, and named faces. See [Exporting Apple Photos with osxphotos](/photos/guides/apple-photos/) for step-by-step commands and nightly automation.',
          },
          {
            type: 'h3',
            text: 'Option B: Direct iPhone-to-NAS or computer with PhotoSync or Möbius Sync',
          },
          {
            type: 'p',
            text: 'If you prefer not to keep a Mac running Apple Photos, **PhotoSync** transfers directly from iOS to an SMB share, SFTP server, WebDAV endpoint, or its local companion app. Set it to keep original formats (HEIC/DNG/MOV) and include Live Photo companions. If you already rely on Syncthing, **Möbius Sync** can export new iOS camera roll items into a Syncthing shared folder.',
          },
        ],
      },
      {
        id: 'android-options',
        heading: 'Android workflows',
        blocks: [
          {
            type: 'p',
            text: 'Android gives sync tools direct access to `DCIM/Camera` and other media folders, making continuous local sync straightforward:',
          },
          {
            type: 'ul',
            items: [
              '**Syncthing:** Share `DCIM/Camera` (and optionally `Pictures/Screenshots` or messaging folders) as a **Send Only** folder on Android and **Receive Only** on your computer or NAS. That way deleting photos on your phone to free space later does not delete your archived copies on disk when configured with ignore-deletes or separate archival copies.',
              '**FolderSync or PhotoSync:** Configure a one-way sync from `DCIM/Camera` to your NAS SMB or SFTP folder whenever the phone is on home Wi-Fi and charging.',
              '**Nextcloud Auto Upload:** If Nextcloud already receives your Android camera uploads, simply add that folder on your server or desktop client to {{photos}} read-only.',
            ],
          },
        ],
      },
      {
        id: 'cameras-and-sd-cards',
        heading: 'Dedicated cameras and SD cards',
        blocks: [
          {
            type: 'p',
            text: 'For mirrorless, DSLR, compact, or action cameras, copy your SD or CFexpress cards straight into a local folder or NAS share using your OS file manager, Finder/Explorer, `rsync`, or your camera import tool. Keep RAW and JPEG shots together in the same folder—{{photos}} pairs RAW+JPEG shots automatically into a single photo entry and reads camera video `.thm` thumbnail sidecars alongside clips. Over 1,200 camera RAW models are supported ([see full format list](/formats/)).',
          },
        ],
      },
      {
        id: 'optional-folder-convention',
        heading: 'Optional folder convention for ongoing syncs',
        blocks: [
          {
            type: 'p',
            text: 'You never have to reorganize existing folders. If you are setting up new incoming sync destinations from scratch and want a simple layout that keeps devices from colliding, one clean option is one subfolder per source:',
          },
          {
            type: 'code',
            lang: 'text',
            caption: 'Strictly optional example layout for incoming device folders',
            code: `Photos/
  Phone-Alex/           # Syncthing or PhotoSync target
  Phone-Sam/            # PhotoSync or Möbius Sync target
  Apple-Photos-Export/  # Nightly osxphotos --update folder
  Camera-Fuji/          # Copied from SD cards (RAW + JPEG together)`,
          },
        ],
      },
      {
        id: 'watched-folders',
        heading: 'Adding watched folders in minnex.photos',
        blocks: [
          {
            type: 'p',
            text: 'Once your sync tool is copying files to disk, add the folder in {{photos}} and choose a watch cadence matching how the drive is connected:',
          },
          {
            type: 'dl',
            items: [
              {
                term: 'Watched (`live`)',
                detail:
                  'Uses filesystem notifications to spot new photos within moments. Best for local internal or always-attached drives.',
              },
              {
                term: 'Every hour (`hourly`)',
                detail:
                  'Rescans once per hour. Ideal for SMB/NFS NAS shares where live OS filesystem events may not propagate reliably.',
              },
              {
                term: 'Every day (`daily`)',
                detail:
                  'Rescans once daily. Pairs neatly with nightly `osxphotos`, `cron`, or charging-overnight phone backups.',
              },
              {
                term: 'Every week (`weekly`)',
                detail:
                  'Light periodic check for archive folders that change infrequently, such as SD card imports or historical backups.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Because {{photos}} never writes to source folders, your sync tool remains the sole writer and there is zero risk of sync conflicts or modified originals.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 2. /photos/guides/apple-photos/
  // -------------------------------------------------------------------------
  {
    slug: 'apple-photos',
    app: 'photos',
    path: '/photos/guides/apple-photos/',
    markdownPath: '/photos/guides/apple-photos.md',
    category: 'Apple Photos',
    shortTitle: 'Exporting Apple Photos with osxphotos',
    title: 'Exporting Apple Photos with osxphotos (and Importing Back)',
    pageTitle: 'Exporting Apple Photos with osxphotos | Minnex Photos Guides',
    description:
      'How to export an Apple Photos library incrementally with osxphotos while preserving albums, favorites, edits, Live Photos, faces, pets, and adjusted dates, automate nightly runs with launchd, and round-trip albums back.',
    summary:
      'Keep an open, incremental mirror of Apple Photos on disk with albums, favorites, edits, faces, pets, and adjusted dates intact—and import albums back anytime.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    related: ['phone-sync', 'imports-and-archives', 'export-and-backup'],
    sections: [
      {
        id: 'why-osxphotos',
        heading: 'Why export with osxphotos instead of Photos.app',
        blocks: [
          {
            type: 'p',
            text: 'Apple Photos stores your media inside an opaque `.photoslibrary` bundle whose albums, favorites, face labels, titles, descriptions, keywords, edits, and manual date adjustments live inside a proprietary SQLite database rather than on the files themselves. Using **File → Export** inside Photos.app works for a few pictures, but for a full library it drops album membership, favorites, and face/pet tags and cannot incrementally update a folder over time.',
          },
          {
            type: 'p',
            text: '[`osxphotos`](https://github.com/RhetTbull/osxphotos) is a widely used, open-source macOS command-line tool that reads your Apple Photos library read-only and exports clean files on disk along with full metadata sidecars. Running it incrementally gives you a durable, vendor-independent backup that any photo viewer can read.',
          },
        ],
      },
      {
        id: 'what-minnex-reads',
        heading: 'What minnex.photos reads from an osxphotos export',
        blocks: [
          {
            type: 'p',
            text: 'When you point {{photos}} at an `osxphotos` export folder, it reads both standalone `.xmp` sidecars and full `<file>.osxphotos.json` sidecars natively without modifying any exported file:',
          },
          {
            type: 'ul',
            items: [
              '**Originals, edits, Live Photos & bursts:** Pairs untouched originals with edited variants, Live Photo motion `.mov` files, and burst picks so each memory appears cleanly once.',
              '**Albums & favorites:** Can automatically recreate your Apple Photos albums and mark favorites via the reversible toggles **Import albums from exported libraries** and **Import favorites from exported libraries** (off by default; switch on or off anytime in Settings without re-importing).',
              '**Faces & pets:** Imports named people (with face region boxes) and Apple Photos pet names as evidence for grouping.',
              '**Titles, descriptions, keywords & ratings:** Brings over your captions, titles, user keywords, and ratings.',
              '**Adjusted dates & locations:** Detects dates you manually corrected inside Apple Photos and ranks them appropriately, while distinguishing real edits from timezone shifts.',
            ],
          },
        ],
      },
      {
        id: 'install-osxphotos',
        heading: 'Installing osxphotos on macOS',
        blocks: [
          {
            type: 'p',
            text: 'Install `osxphotos` via Homebrew, `uv`, or `pipx` in Terminal:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `# Option 1: Homebrew
brew install osxphotos

# Option 2: uv (Python tool manager)
uv tool install osxphotos

# Verify installation
osxphotos version`,
          },
          {
            type: 'note',
            tone: 'info',
            title: 'macOS permissions',
            text: 'The first time `osxphotos` reads your Photos library, macOS may ask for Photos or Full Disk Access for your Terminal app under **System Settings → Privacy & Security**. If you use iCloud Photos, turn on **Download Originals to this Mac** in Photos settings (or add `--download-missing`) so originals are present locally.',
          },
        ],
      },
      {
        id: 'incremental-export',
        heading: 'Running a safe incremental export with --update',
        blocks: [
          {
            type: 'p',
            text: 'Create a destination folder on a local drive or external disk (for example `~/Photos/Apple-Photos-Export`) and run an incremental export:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `osxphotos export ~/Photos/Apple-Photos-Export \\
  --update \\
  --directory "{created.year}/{created.mm}" \\
  --sidecar xmp \\
  --download-missing \\
  --retry 3`,
          },
          {
            type: 'p',
            text: 'Key flags explained:',
          },
          {
            type: 'ul',
            items: [
              '**`--update`:** Records what has already been exported in a small database inside the export folder so subsequent runs only copy new photos, new edits, or changed metadata.',
              '**`--directory "{created.year}/{created.mm}"`:** Optional clean year/month folder layout (any template you prefer works equally well).',
              '**`--sidecar xmp`:** Writes standard `.xmp` sidecars next to each file without modifying the original image bytes (much faster and safer than rewriting EXIF in place). If you also generate `<file>.osxphotos.json` sidecars via an `osxphotos` template/runner script with a `schema` starting with `osxphotos`, {{photos}} reads those rich JSON records automatically—including Apple Photos albums, favorites, bursts, hidden flags, and face/pet boxes.',
              '**`--download-missing`:** Fetches originals from iCloud Photos on demand if your Mac uses Optimize Mac Storage.',
            ],
          },
        ],
      },
      {
        id: 'nightly-launchd',
        heading: 'Automating nightly exports with launchd',
        blocks: [
          {
            type: 'p',
            text: 'To keep your local export up to date automatically every night without thinking about it, save a small `launchd` user agent at `~/Library/LaunchAgents/local.osxphotos-export.plist` (adjusting the path to `osxphotos` from `which osxphotos` and your export folder):',
          },
          {
            type: 'code',
            lang: 'xml',
            caption: '~/Library/LaunchAgents/local.osxphotos-export.plist',
            code: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>local.osxphotos-export</string>
  <key>ProgramArguments</key>
  <array>
    <string>/opt/homebrew/bin/osxphotos</string>
    <string>export</string>
    <string>/Users/YOURNAME/Photos/Apple-Photos-Export</string>
    <string>--update</string>
    <string>--directory</string>
    <string>{created.year}/{created.mm}</string>
    <string>--sidecar</string>
    <string>xmp</string>
    <string>--download-missing</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>3</integer>
    <key>Minute</key>
    <integer>15</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>/tmp/osxphotos-export.log</string>
  <key>StandardErrorPath</key>
  <string>/tmp/osxphotos-export.err</string>
</dict>
</plist>`,
          },
          {
            type: 'p',
            text: 'Load the schedule once in Terminal, then add the export folder as a **`daily`** watched folder in {{photos}}:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/local.osxphotos-export.plist`,
          },
        ],
      },
      {
        id: 'import-back',
        heading: 'Exporting albums back into Apple Photos',
        blocks: [
          {
            type: 'p',
            text: 'If you curate albums, fix old scan dates, or tag people in {{photos}} and want to copy a selection or album back into Apple Photos, open the **Export** sheet and select the **`Apple Photos through osxphotos import`** target preset.',
          },
          {
            type: 'p',
            text: 'That preset configures **By album** layout, places photos belonging to multiple albums in each album folder, and writes standard `<file name>.xmp` sidecars automatically. Then run `osxphotos import` on the exported folder:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `osxphotos import /path/to/minnex-export \\
  --walk \\
  --album "{filepath.parent.name}" \\
  --skip-dups \\
  --dup-albums \\
  --sidecar`,
          },
          {
            type: 'p',
            text: 'The `--skip-dups --dup-albums` flags prevent duplicate copies inside Apple Photos while still adding each photo to every matching album folder, and `--sidecar` applies titles, descriptions, keywords, locations, and dates from the exported `.xmp` sidecars.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 3. /photos/guides/imports-and-archives/
  // -------------------------------------------------------------------------
  {
    slug: 'imports-and-archives',
    app: 'photos',
    path: '/photos/guides/imports-and-archives/',
    markdownPath: '/photos/guides/imports-and-archives.md',
    category: 'Importing & Cleanup',
    shortTitle: 'Existing Folders, Google Takeout, Lightroom & Drives',
    title: 'Gathering Existing Photo Folders, Google Takeout, Lightroom & Drives',
    pageTitle: 'Importing Existing Folders, Google Takeout & Lightroom | Minnex Photos Guides',
    description:
      'How to bring decades of existing photo folders, duplicate backup drives, Google Takeout archives, Lightroom/DigiKam XMP sidecars, Picasa folders, and undated scans into one clean local library without reorganizing files first.',
    summary:
      'Add messy drives, Google Takeout exports, Lightroom/DigiKam XMP sidecars, Picasa archives, and old scans as-is—no upfront folder cleanup or deduplication required.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    related: ['export-and-backup', 'apple-photos', 'routes-and-workouts'],
    sections: [
      {
        id: 'no-cleanup-first',
        heading: 'You do not need to clean up folders first',
        blocks: [
          {
            type: 'note',
            tone: 'tip',
            title: 'Add existing drives and backups as-is',
            text: 'You do not need to sort folders, rename files, or hunt down duplicates before importing. Point {{photos}} directly at your old laptops, external hard drives, NAS folders, and cloud exports right where they sit. Every source folder stays strictly read-only, duplicates collapse automatically into one entry showing the sharpest copy, and if you later want a single clean, deduplicated folder tree on disk, you can export one anytime with the [Export sheet](/photos/guides/export-and-backup/).',
          },
          {
            type: 'p',
            text: 'Most real photo archives grew over twenty years across different phones, cameras, backup drives, and cloud downloads. Trying to manually tidy folders before indexing is slow and risky. Treating your existing folders as read-only inputs lets software reconcile overlapping copies, conflicting timestamps, and companion sidecars safely first.',
          },
        ],
      },
      {
        id: 'google-takeout',
        heading: 'Google Photos via Google Takeout (one-time & scheduled)',
        blocks: [
          {
            type: 'p',
            text: 'To take a complete local copy out of Google Photos, visit [Google Takeout](https://takeout.google.com/), deselect everything, and check **Google Photos**. Two settings make large exports much easier to handle:',
          },
          {
            type: 'ul',
            items: [
              '**Choose larger archive chunks (10 GB or 50 GB)** so you have fewer `.zip` or `.tgz` files to extract.',
              '**Optional scheduled export:** Choose *Export every 2 months for 1 year* if you still use Google Photos during a gradual transition.',
            ],
          },
          {
            type: 'p',
            text: 'Extract all archives into one folder (or leave each batch in its own subfolder) and **keep the `.json` and `.supplemental-metadata.json` files right beside the photos**. Do not delete them or run scripts to rewrite your JPEGs first.',
          },
          {
            type: 'p',
            text: '{{photos}} reads Google Takeout sidecars natively—including capture dates, GPS (`geoDataExif` and `geoData`), titles, descriptions, tagged people names, `-edited` original pairing, and album folders (toggleable via **Import albums from exported libraries**).',
          },
        ],
      },
      {
        id: 'lightroom-digikam-xmp',
        heading: 'Lightroom Classic, DigiKam, Adobe Bridge & XMP sidecars',
        blocks: [
          {
            type: 'p',
            text: 'Desktop catalog apps such as **Lightroom Classic**, **DigiKam**, **Darktable**, and **Adobe Bridge** store tags, ratings, titles, locations, and face regions in their own database unless written to standard `.xmp` sidecar files. Keeping `.xmp` sidecars beside your photos is a strong long-term archival habit because it makes your work readable by almost any local photo tool.',
          },
          {
            type: 'ul',
            items: [
              '**Lightroom Classic:** Open *Catalog Settings → Metadata* and enable **Automatically write changes into XMP** (or select photos and press `Cmd+S` / `Ctrl+S` to save metadata to file).',
              '**DigiKam:** Open *Settings → Configure DigiKam → Metadata → Sidecars* and enable writing to XMP sidecars (read-only items or all items).',
            ],
          },
          {
            type: 'p',
            text: '{{photos}} automatically pairs both `<stem>.xmp` and `<filename>.xmp` sidecars beside RAW, JPEG, HEIC, and video files, reading dates, coordinates, titles, descriptions, keywords, ratings, and face regions while leaving both your files and your existing Lightroom/DigiKam catalog completely untouched.',
          },
        ],
      },
      {
        id: 'picasa-archives',
        heading: 'Legacy Picasa archives (.picasaoriginals & .picasa.ini)',
        blocks: [
          {
            type: 'p',
            text: 'If you have old folders managed by Google Picasa, keep them intact rather than pruning hidden folders:',
          },
          {
            type: 'ul',
            items: [
              '**`.picasaoriginals` folders:** {{photos}} specifically inspects hidden `.picasaoriginals` folders and pairs each untouched original inside `.picasaoriginals` with its edited version in the parent folder so both appear as one photo rather than duplicates.',
              '**Date-named folders:** Standard Picasa `YYYY-MM-DD` folder names are recognized as date clues when files lack EXIF timestamps.',
              '**`.picasa.ini` files:** Leaving `.picasa.ini` files beside your photos is harmless and preserves legacy edit history. If you want Picasa face labels or stars stored inside `.picasa.ini` converted into standard `.xmp` sidecars, open-source tools like DigiKam or ExifTool scripts can write sidecars from them without altering the image files.',
            ],
          },
        ],
      },
      {
        id: 'external-drives-and-nas',
        heading: 'External drives and NAS shares (online & offline)',
        blocks: [
          {
            type: 'p',
            text: 'You can add folders on USB hard drives, SD archive disks, or SMB/NFS NAS shares directly:',
          },
          {
            type: 'ul',
            items: [
              '**Offline drives stay browsable:** Once indexed, thumbnails, timelines, people, places, trips, and search results stay in your local catalog even when the external drive is unplugged. Opening the full-resolution original or exporting simply asks you to reconnect that drive.',
              '**NAS previews:** Thumbnails are cached locally on your computer for fast scrolling. If you move a library between machines or store it alongside a NAS, **Settings → Library → Keep the previews in the library folder** keeps previews inside your library folder with relative paths.',
              '**Watch schedules for NAS:** Choose `hourly` or `daily` for network mounts rather than `live` so rescans stay quiet and reliable.',
            ],
          },
        ],
      },
      {
        id: 'cloud-synced-folders',
        heading: 'Cloud-synced folders & online-only files (Dropbox, OneDrive, iCloud Drive, Jottacloud, Proton Drive)',
        blocks: [
          {
            type: 'p',
            text: 'You can point {{photos}} read-only at photo folders synced by Dropbox, OneDrive, iCloud Drive, Google Drive, Proton Drive, or Jottacloud—with two important behaviors to know:',
          },
          {
            type: 'ul',
            items: [
              '**Online-only placeholders are never fetched automatically:** On macOS (`SF_DATALESS` / Apple File Provider) and Windows (Files On-Demand / Smart Sync attributes), {{photos}} detects cloud-only placeholders without opening or reading their bytes. Files already stored locally on disk import right away; online-only files are marked **In the cloud** and listed in **Activity** so scanning never silently fills your drive.',
              '**Opt-in download when you are ready:** Open **Activity → Folders** and select a cloud-synced folder to see how many online-only files it contains and how much disk space downloading them requires. {{photos}} checks free space first and downloads those files through the OS sync client only after you confirm. Alternatively, mark the folder **Keep Downloaded** / **Always keep on this device** in Finder or File Explorer and let the next scan import them automatically.',
              '**Cloud-only archives (such as Jottacloud Archive/Backup):** Because {{photos}} has no cloud-API logins, photos that exist only in a cloud archive (outside a local synced folder) are not visible until you sync or export them to disk—for example using the Jottacloud desktop sync folder or [`rclone`](https://rclone.org/) to mirror an archive to a local drive or NAS.',
              '**Keep the Minnex catalog off cloud sync:** Only your *source photo folders* should live inside Dropbox, OneDrive, iCloud Drive, or Jottacloud. Keep your `~/Minnex` catalog folder itself on regular local storage so sync clients cannot cause SQLite database conflicts.',
            ],
          },
        ],
      },
      {
        id: 'undated-scans-rough-sort',
        heading: 'Dating old prints, scans & social media saves',
        blocks: [
          {
            type: 'p',
            text: 'Scanned shoebox prints and photos saved from chat apps rarely have accurate camera dates. {{photos}} detects undated scans and queues them in **`Tidy → Rough sort`**, grouped by scan batch so you can date an entire stack in minutes.',
          },
          {
            type: 'ul',
            items: [
              '**By person’s age:** Pick a person in the photo who has a birthday in your library, slide their apparent age (in months for babies, or years for children and adults), and {{photos}} computes the year automatically.',
              '**Honest precision:** Save dates as exact or approximate as you truly know—for example `1958`, `Roughly 1958`, `Summer 1958`, or `1957–1959`.',
              '**Manual queue:** Select any photo with a wrong scanner or messaging date and choose **Send to Rough sort** to date it with the same workflow.',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 4. /photos/guides/routes-and-workouts/
  // -------------------------------------------------------------------------
  {
    slug: 'routes-and-workouts',
    app: 'photos',
    path: '/photos/guides/routes-and-workouts/',
    markdownPath: '/photos/guides/routes-and-workouts.md',
    category: 'Location & Fitness Data',
    shortTitle: 'GPS Location History & Workouts',
    title: 'Keeping Local Archives of Your GPS Timelines & Workouts',
    pageTitle: 'Local Archives of GPS Timelines & Workouts | Minnex Photos Guides',
    description:
      'How to export and automatically archive daily GPS location history (Rond, Arc, Google Maps Timeline, OwnTracks, GPSLogger) and workouts (Strava, Garmin, Apple Watch, Suunto, Polar, Wahoo, Coros, Komoot) as local files.',
    summary:
      'Reclaim your daily location timelines and workout tracks from cloud platforms into durable local files that also enrich trips and place untagged camera photos.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    related: ['imports-and-archives', 'phone-sync', 'export-and-backup'],
    sections: [
      {
        id: 'why-local-tracks',
        heading: 'Why keep your own GPS and workout files on disk',
        blocks: [
          {
            type: 'p',
            text: 'Years of runs, hikes, bike rides, and daily travel timelines often sit locked inside watch apps, fitness platforms, or phone-only databases that can change policy or vanish when you switch devices. Saving those records in standard local formats (`.gpx`, `.fit`, `.tcx`, `.sml`, `.json`, `.kml`) gives you a permanent personal log on your own drive.',
          },
          {
            type: 'p',
            text: 'When you include those folders in {{photos}}, your location timelines and workout tracks are read read-only to draw routes on offline maps, build richer trips and daily chapters, and suggest accurate places for older camera photos that were shot without GPS.',
          },
        ],
      },
      {
        id: 'daily-location-history',
        heading: 'Daily location history (continuous timelines)',
        blocks: [
          {
            type: 'p',
            text: '{{photos}} natively reads exports and backups from the major personal location timeline apps without conversion:',
          },
          {
            type: 'table',
            headers: ['App / Source', 'Supported file formats', 'How to keep a local copy'],
            rows: [
              [
                '**Rond** (iOS)',
                '`.rondbackup`',
                'Enable automatic backup to **iCloud Drive** inside Rond, then point a watched folder on your Mac (or synced copy) at the Rond backup folder.',
              ],
              [
                '**Arc Timeline** (iOS)',
                'Daily / monthly `.json` exports',
                'Turn on automated JSON backups to **iCloud Drive** inside Arc Timeline (`Export → JSON`) and watch that folder.',
              ],
              [
                '**Google Maps Timeline** (on-device)',
                'On-device `location-history.json` (`semanticSegments` / `rawSignals`)',
                '**iOS:** Google Maps → Profile → *Your Timeline* → `⋯` → *Location & privacy settings* → **Export Timeline data**. **Android:** *Settings → Location → Location services → Timeline* → **Export Timeline data**. Copy the JSON file to your local archive folder.',
              ],
              [
                '**Google Takeout** (historical)',
                '`Records.json`, Semantic Location History (`YYYY_MONTH.json`), `Timeline Edits.json`, `.kml` / `.kmz`',
                'Keep the extracted `Location History (Timeline)` folder from your Takeout archive intact and include it in your watched folders.',
              ],
              [
                '**OwnTracks**',
                'Recorder monthly `.rec` files & `.json` exports',
                'Sync your OwnTracks Recorder store directory (or JSON exports) to a local folder on your computer or NAS.',
              ],
              [
                '**GPSLogger & general loggers**',
                'GPSLogger `.csv`, `.geojson`, `.kml`/`.kmz`, and long `.gpx` / `.fit` logs (>12 h)',
                'Sync logger output folders from Android via Syncthing or FolderSync into your local archive.',
              ],
            ],
          },
        ],
      },
      {
        id: 'bulk-workout-archives',
        heading: 'One-time bulk workout archives',
        blocks: [
          {
            type: 'note',
            tone: 'tip',
            title: 'Gzipped files work directly',
            text: '{{photos}} reads **`.gpx`**, **`.fit`**, **`.tcx`**, and **`.sml`** natively—and also reads gzip-compressed **`.fit.gz`**, **`.gpx.gz`**, and **`.tcx.gz`** files directly. You do not need to manually decompress hundreds of `.gz` files from Strava or watch exports.',
          },
          {
            type: 'p',
            text: 'If you have years of workouts on a fitness service, request your full data archive once and save it locally:',
          },
          {
            type: 'table',
            headers: ['Platform', 'How to export your full archive', 'What to keep on disk'],
            rows: [
              [
                '**Strava**',
                'Web: *Settings → My Account → Download or Delete Your Account → Get Started → Request Your Archive*',
                'Unzip and keep the `activities/` folder (contains `.fit.gz`, `.gpx.gz`, `.tcx.gz`, `.gpx`, `.fit`—readable as-is).',
              ],
              [
                '**Garmin Connect**',
                'Web: *Account Management → Data Management → Export Your Data*',
                'Unzip and keep the `DI-Connect-Fitness` folder containing your `.fit` and `.tcx` activity files.',
              ],
              [
                '**Apple Health (Apple Watch)**',
                'iPhone: *Health app → Profile picture → Export All Health Data*',
                'Unzip `export.zip` and keep `apple_health_export/workout-routes/*.gpx`.',
              ],
              [
                '**Suunto**',
                'Export `.sml` (Moveslink), `.fit`, or `.gpx` files from Suunto / Moveslink archives',
                'Drop the `.sml`, `.fit`, or `.gpx` files directly into your workouts folder.',
              ],
              [
                '**Polar Flow**',
                'Web: *Account → Settings → Download your data* (or export TCX/GPX per session / bulk tools)',
                'Save exported `.tcx` and `.gpx` activity files locally.',
              ],
              [
                '**Wahoo, Coros & Komoot**',
                'Export `.fit`, `.tcx`, or `.gpx` recordings from each service’s web dashboard or account export',
                'Keep the `.fit`, `.tcx`, or `.gpx` files in your local archive folder.',
              ],
            ],
          },
        ],
      },
      {
        id: 'ongoing-workout-automation',
        heading: 'Ongoing workout automation (drop into a watched folder)',
        blocks: [
          {
            type: 'p',
            text: 'After saving your historical archive once, set up a lightweight export so every new run, hike, or ride lands in a local folder automatically:',
          },
          {
            type: 'ul',
            items: [
              '**Health Auto Export (iOS / Apple Watch):** Schedule automatic GPX workout route exports to **iCloud Drive** so new Apple Watch workouts appear in a watched folder on your Mac automatically.',
              '**HealthFit (iOS / Apple Watch):** Auto-exports `.fit` workout files to iCloud Drive, Nextcloud, WebDAV, or a folder synced via Syncthing.',
              '**RunGap (iOS):** Pulls workouts from Apple Health, Garmin, Strava, Suunto, Polar, Wahoo, and Coros and exports standard `.fit`/`.gpx`/`.tcx` files to local cloud-synced folders.',
              '**Health Sync (Android):** Continuously exports activities from Garmin, Samsung Health, or Health Connect to synced folders.',
              '**Gadgetbridge (Android):** Open-source companion app for supported watches and bands that saves local `.gpx` tracks directly on Android with zero cloud—sync that folder to your computer with Syncthing.',
              '**Scheduled CLI pullers (macOS / Linux / NAS):** Open-source tools such as `garmin-backup` or `strava-offline` can run on a `cron`, `systemd` timer, or `launchd` schedule to mirror new `.fit` and `.gpx` files into your watched archive folder.',
            ],
          },
        ],
      },
      {
        id: 'optional-archive-layout',
        heading: 'Optional folder layout for timelines and workouts',
        blocks: [
          {
            type: 'p',
            text: 'As with photos, **any folder layout works**—you can mix tracks alongside photos or keep them in a separate folder. If you want a clean optional convention for your archive drive:',
          },
          {
            type: 'code',
            lang: 'text',
            caption: 'Strictly optional example layout for location & workout archives',
            code: `Archive/
  Location-History/
    Rond/              # .rondbackup synced from iCloud Drive
    Arc/               # Daily/monthly Arc JSON exports
    Google-Timeline/   # On-device location-history.json + Takeout history
    OwnTracks/         # Monthly .rec / JSON files
  Workouts/
    Strava/            # Extracted archive activities/ (.fit.gz, .gpx.gz, .tcx.gz)
    Garmin/            # DI-Connect-Fitness/ + scheduled garmin-backup
    Apple-Watch/       # Health Auto Export / HealthFit synced folder`,
          },
          {
            type: 'p',
            text: 'Add the parent folder in {{photos}} (alongside your photo folders) with a **`daily`** or **`weekly`** watch cadence. New timelines and tracks are picked up automatically while original files remain read-only.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 5. /photos/guides/sharing-and-remote/
  // -------------------------------------------------------------------------
  {
    slug: 'sharing-and-remote',
    app: 'photos',
    path: '/photos/guides/sharing-and-remote/',
    markdownPath: '/photos/guides/sharing-and-remote.md',
    category: 'Sharing & Remote Access',
    shortTitle: 'Sharing with Phones, Family & Tailscale',
    title: 'Sharing Your Local Photo Library with Phones, Family & Tailscale',
    pageTitle: 'Sharing Your Library with Phones, Family & Tailscale | Minnex Photos Guides',
    description:
      'How to browse your local minnex.photos library from phones, tablets, web browsers, and the desktop app on another computer, manage household devices, and connect privately from anywhere using Tailscale with zero port forwarding.',
    summary:
      'Pair phones, tablets, family devices, and other desktop computers over home Wi-Fi or Tailscale—with pinned TLS and zero public cloud exposure.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    related: ['headless-server', 'phone-sync', 'compute-pool'],
    sections: [
      {
        id: 'private-by-default',
        heading: 'Local-only by default, private when shared',
        blocks: [
          {
            type: 'p',
            text: 'Out of the box, {{photos}} listens only on your own computer (`127.0.0.1`). Network access stays off until you explicitly turn it on inside **`Settings → Library Sharing`**. When you do enable it, there are no accounts and no cloud relay servers—authorized devices talk directly to your library computer over your home network or your private Tailscale network.',
          },
        ],
      },
      {
        id: 'phones-and-browsers',
        heading: 'Browsing from phones, tablets, and web browsers',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                title: 'Enable Library Sharing on your library computer',
                text: 'Open **`Settings → Library Sharing`** and turn on **Allow phones and browsers to view this library**.',
              },
              {
                title: 'Create a pairing code',
                text: 'Click **Connect phone or browser**. {{photos}} generates a QR code, a 10-minute viewer link, and an **8-character pairing code** using your computer’s `.local` hostname or LAN address.',
              },
              {
                title: 'Scan or open on your phone or tablet',
                text: 'Scan the QR code with your phone camera (or open the viewer link in Safari, Chrome, or Firefox). The device receives an authorized viewer session immediately.',
              },
            ],
          },
          {
            type: 'note',
            tone: 'tip',
            title: 'Firewall or Local Network prompt (or clicked Cancel by mistake?)',
            text: 'Windows and macOS ask once before letting devices on your home Wi-Fi connect. Click **Allow** (*Tillat* in Norwegian on Windows)—not **Cancel** (*Avbryt*). See the illustrated per-OS walkthrough and recovery steps in [Pairing a phone or tablet (Firewall & Network permissions)](/guides/#pairing).',
          },
          {
            type: 'note',
            tone: 'info',
            title: 'Shared or untrusted Wi-Fi',
            text: 'Under **`Settings → Library Sharing → Advanced…`**, you can turn on **Require HTTPS on local network** if you use shared Wi-Fi, or set a fixed **Gateway port** and **Bind address** when your firewall requires explicit rules.',
          },
        ],
      },
      {
        id: 'desktop-client-remote',
        heading: 'Browsing from the desktop app on another computer',
        blocks: [
          {
            type: 'p',
            text: 'If your photos live on a desktop PC, Mac Mini, or headless Linux server and you want the full desktop window on a laptop, install {{photos}} on the laptop and select the **`Connect to another computer`** tab during setup:',
          },
          {
            type: 'ul',
            items: [
              '**On-demand LAN discovery:** While the **Connect to another computer** screen is open, {{photos}} scans your local network for computers sharing a library and lists them with their name, OS, and photo count. Click **Connect** to fill the address automatically.',
              '**Or paste a link / Tailscale address:** Enter the pairing link or Tailscale address directly if the two computers are on different networks.',
              '**Enter the 8-character pairing code:** Give the laptop a recognizable name (for example *Travel Laptop*) and click **Connect and pair**.',
              '**Pinned TLS & OS keychain:** The desktop client pins the host’s TLS `SHA-256` certificate and stores the access token inside your operating system credential store (macOS Keychain, Windows Credential Manager, or Linux Secret Service).',
            ],
          },
        ],
      },
      {
        id: 'family-devices',
        heading: 'Household and family sharing',
        blocks: [
          {
            type: 'p',
            text: 'Every paired phone, tablet, browser, and laptop appears individually under **Authorized phones & browsers** in **`Settings → Library Sharing`**, showing when it connected and when it was last active.',
          },
          {
            type: 'ul',
            items: [
              '**Name each device clearly:** Click **Rename** beside any device (for example *Emma’s iPhone* or *Living Room iPad*) so it is obvious who is connected.',
              '**Revoke one device anytime:** If a phone is lost or replaced, click **Revoke access** on that single device—every other family device keeps working uninterrupted.',
            ],
          },
        ],
      },
      {
        id: 'tailscale-remote',
        heading: 'Private remote access from anywhere with Tailscale',
        blocks: [
          {
            type: 'p',
            text: 'Opening router ports directly to the public internet is unnecessary and fragile. Instead, [Tailscale](https://tailscale.com/) creates an encrypted, peer-to-peer WireGuard mesh connecting only your own devices (with a free personal plan for home use).',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Install Tailscale on both devices',
                text: 'Install Tailscale on your library computer (macOS, Windows, or Linux server) and on your phone, tablet, or laptop, signing into your own private tailnet.',
              },
              {
                title: 'Switch the address pill to Tailscale',
                text: 'Open **`Settings → Library Sharing`** and click **Connect phone or browser**. When Tailscale is active, {{photos}} detects it automatically and displays a **`Tailscale`** switcher right next to **`Home network`**.',
              },
              {
                title: 'Scan or copy the Tailscale link',
                text: 'Select **`Tailscale`** so the QR code and viewer link use your private Tailscale address, then pair your phone or remote desktop client. Your library is now reachable privately over cellular data or travel Wi-Fi with zero port forwarding and zero public exposure.',
              },
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 6. /photos/guides/headless-server/
  // -------------------------------------------------------------------------
  {
    slug: 'headless-server',
    app: 'photos',
    path: '/photos/guides/headless-server/',
    markdownPath: '/photos/guides/headless-server.md',
    category: 'Linux Server & NAS',
    shortTitle: 'Running Headless on a Linux Server or NAS',
    title: 'Running minnex.photos Headless on a Linux Server or NAS',
    pageTitle: 'Running Headless on a Linux Server or NAS | Minnex Photos Guides',
    description:
      'How to install and run Minnex.Photos.Server on Debian, Ubuntu, Fedora, RHEL, or Arch Linux (x64 & arm64) with systemd, zero GUI dependencies, SSH QR pairing via minnex-photos pair, Tailscale, and optional remote GPU compute.',
    summary:
      'Install native Electron-free headless packages (.deb, .rpm, Arch) with systemd, pair over SSH via ASCII QR code, and optionally borrow a desktop GPU.',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    related: ['sharing-and-remote', 'compute-pool', 'export-and-backup'],
    sections: [
      {
        id: 'server-packages',
        heading: 'Native headless packages (zero GUI dependencies)',
        blocks: [
          {
            type: 'p',
            text: '`Minnex.Photos.Server` packages the headless engine, `minnex-photos` CLI, bundled media tools, and `systemd` unit with **zero Electron, GTK, X11, or Wayland dependencies**. Packages are published for both **`x64`** and **`arm64`** on the [Download page](/download/):',
          },
          {
            type: 'table',
            headers: ['Distribution', 'Package format', 'Included integration'],
            rows: [
              [
                '**Debian / Ubuntu** (`x64`, `arm64`)',
                '`Minnex.Photos.Server-<ver>-linux-<arch>.deb`',
                '`minnex` system user, `/opt/minnex/photos-server`, `/usr/bin/minnex-photos`, `minnex-photos-server.service`',
              ],
              [
                '**Fedora / RHEL / Rocky / Alma** (`x64`, `arm64`)',
                '`Minnex.Photos.Server-<ver>-linux-<arch>.rpm`',
                'Same layout plus `/usr/lib/firewalld/services/minnex-photos.xml` for `firewalld`',
              ],
              [
                '**Arch Linux** (`x64`, `arm64`)',
                '`Minnex.Photos.Server-<ver>-linux-<arch>.pkg.tar.zst` & `minnex-photos-server-bin.PKGBUILD`',
                '`sysusers.d` `minnex` user, `/usr/bin/minnex-photos`, `minnex-photos-server.service`',
              ],
            ],
          },
          {
            type: 'p',
            text: 'The service stores your catalog state in `/var/lib/minnex-photos` and regeneratable preview caches in `/var/cache/minnex-photos`, running under the unprivileged `minnex` system user with `ProtectSystem=strict` and `ProtectHome=read-only`.',
          },
        ],
      },
      {
        id: 'install-and-systemd',
        heading: 'Installing and enabling the systemd service',
        blocks: [
          {
            type: 'p',
            text: 'Download the matching package from [Download](/download/) (verify with `SHA256SUMS.txt` if desired) and install it with your system package manager:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `# Debian / Ubuntu
sudo apt install ./Minnex.Photos.Server-*-linux-*.deb

# Fedora / RHEL
sudo dnf install ./Minnex.Photos.Server-*-linux-*.rpm

# Arch Linux
sudo pacman -U ./Minnex.Photos.Server-*-linux-*.pkg.tar.zst`,
          },
          {
            type: 'p',
            text: 'Enable and start the background service:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `sudo systemctl enable --now minnex-photos-server.service
sudo systemctl status minnex-photos-server.service`,
          },
          {
            type: 'p',
            text: 'On Fedora/RHEL hosts running `firewalld`, open the included service definition on your LAN or Tailscale zone when you enable network access:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `sudo firewall-cmd --add-service=minnex-photos --permanent
sudo firewall-cmd --reload`,
          },
        ],
      },
      {
        id: 'permissions-and-folders',
        heading: 'Checking health and adding photo folders over SSH',
        blocks: [
          {
            type: 'p',
            text: 'Make sure the `minnex` system user has **read-only** filesystem access (read + traverse `r-x` on directories, read `r--` on files) to your photo folders—never grant write permission to original photo directories. Adding `minnex` to a read-only media group or applying POSIX read ACLs (`setfacl -R -m u:minnex:rX /srv/photos`) works cleanly on most Linux servers and NAS mounts.',
          },
          {
            type: 'p',
            text: 'Check the installation and add your first folder via the `minnex-photos` CLI:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `# Check folders, service status, and bundled media tools
sudo -u minnex MINNEX_HOME=/var/lib/minnex-photos minnex-photos doctor

# Add a read-only photo folder (indexing runs in the background)
sudo -u minnex MINNEX_HOME=/var/lib/minnex-photos minnex-photos add /srv/photos`,
          },
        ],
      },
      {
        id: 'ssh-pairing',
        heading: 'Pairing phones, browsers, and desktop apps over SSH',
        blocks: [
          {
            type: 'p',
            text: 'You never need a local monitor or VNC session to pair devices with a headless server. Run `minnex-photos pair` over SSH to enable network access and print an **ASCII QR code** along with an **8-character pairing code** right in your terminal:',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `sudo -u minnex MINNEX_HOME=/var/lib/minnex-photos minnex-photos pair`,
          },
          {
            type: 'p',
            text: 'Pass `--json` if you prefer structured output for scripts, or `--data <folder>` if you store your library outside the default directory. From there:',
          },
          {
            type: 'ul',
            items: [
              '**Phones & tablets:** Point your phone camera straight at the ASCII QR code in your SSH terminal (or open the printed pairing link).',
              '**Desktop computers:** Open {{photos}} on your Mac, Windows, or Linux desktop, choose **Connect to another computer**, and enter the server address and 8-character code.',
              '**Web interface:** Once paired in a browser, you can manage watched folders, albums, people, and settings right from the web UI.',
            ],
          },
        ],
      },
      {
        id: 'tailscale-and-gpu-worker',
        heading: 'Tailscale remote access and pairing a faster desktop GPU',
        blocks: [
          {
            type: 'p',
            text: 'Two optional companions pair especially well with a small headless server or ARM64 NAS:',
          },
          {
            type: 'ul',
            items: [
              '**Tailscale:** Install Tailscale on the Linux server so you can pair and browse privately from anywhere with zero port forwarding (see [Sharing & Tailscale](/photos/guides/sharing-and-remote/)).',
              '**Remote GPU compute (`minnex.node`):** Low-power servers and NAS boxes are great at serving your library 24/7, but initial face and visual indexing on hundreds of thousands of photos can take a while on a small CPU. Install [standalone minnex.node](/download/#minnex-node) (or use {{photos}}) on your desktop workstation or GPU computer and pair it in **`Settings → Compute Pool`** so it accelerates indexing over encrypted thumbnail batches while every original file stays on your server (see [Compute Pool Guide](/node/guides/compute-pool/)).',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 7. /photos/guides/export-and-backup/
  // -------------------------------------------------------------------------
  {
    slug: 'export-and-backup',
    app: 'photos',
    path: '/photos/guides/export-and-backup/',
    markdownPath: '/photos/guides/export-and-backup.md',
    category: 'Backup & Portability',
    shortTitle: 'Exporting a Clean Archive & Backing Up',
    title: 'Exporting a Clean Archive, Backing Up Locally & Staying Portable',
    pageTitle: 'Exporting a Clean Archive & Backing Up Locally | Minnex Photos Guides',
    description:
      'Practical 3-2-1 local backup guidance, how to export a clean deduplicated folder tree with Custom templates and automatic XMP sidecars in minnex.photos, what folders to back up, and scripting with CLI, HTTP API, and local MCP.',
    summary:
      'Apply the 3-2-1 backup rule, export a clean deduplicated folder tree with automatic XMP sidecars, back up only what matters, and automate with CLI/API/MCP.',
    ogImage: 'og-privacy.png',
    ogImageAlt:
      'Minnex privacy card stating Your files stay in place. Your data stays on your hardware. With pills for Read-only originals, Zero telemetry, and Open SQLite & JSON.',
    related: ['imports-and-archives', 'apple-photos', 'headless-server'],
    sections: [
      {
        id: 'three-two-one',
        heading: 'The 3-2-1 local backup principle',
        blocks: [
          {
            type: 'p',
            text: 'Owning your files locally only protects your memories if a single failed drive, theft, or house fire cannot wipe them out. The classic **3-2-1 rule** remains the clearest, lowest-stress safeguard for personal archives:',
          },
          {
            type: 'ul',
            items: [
              '**3 copies** of everything irreplaceable: your working library plus two independent backups.',
              '**2 different storage media or devices:** for example your main computer or NAS plus an external USB drive kept unplugged between backups.',
              '**1 copy off-site:** either a rotated encrypted external drive stored at a family member’s home, or an automated encrypted backup to off-site storage using open tools such as **Restic**, **BorgBackup**, or **Kopia**.',
            ],
          },
          {
            type: 'p',
            text: 'Note that RAID on a NAS protects against a single disk failing so your system stays online, **not** against accidental deletion, ransomware, or fire—it counts as one copy, not a backup.',
          },
        ],
      },
      {
        id: 'export-clean-archive',
        heading: 'Exporting a clean, deduplicated folder tree',
        blocks: [
          {
            type: 'p',
            text: 'Because {{photos}} leaves your original folders strictly untouched, you can import messy drives and overlapping backups first, let Minnex deduplicate copies, fix old dates, and organize albums, and then export a spotless folder tree to a fresh drive whenever you like.',
          },
          {
            type: 'p',
            text: 'Open the **Export** sheet on your whole library, any filtered view, an album, or a selection. Choose a destination folder and pick one of three folder layouts:',
          },
          {
            type: 'dl',
            items: [
              {
                term: 'Original folders',
                detail:
                  'Keeps each exported photo in the same subfolder hierarchy as your source folders on disk.',
              },
              {
                term: 'By album',
                detail:
                  'Creates one folder per album (with options for photos appearing in multiple albums; items not in any album go directly in the destination folder).',
              },
              {
                term: 'Custom template',
                detail:
                  'Build any folder and filename pattern using quick presets (**Year / Month**, **Country / Town**, **Album**, **Date + Original name**) or clickable and draggable tokens across Date, Place, People & Albums, Camera, and File fields—including a draggable **`Subfolder /`** separator token with a live example path preview.',
              },
            ],
          },
          {
            type: 'h3',
            text: 'Automatic XMP sidecars and untouched originals',
          },
          {
            type: 'p',
            text: 'Every exported file automatically gets a standard **`.xmp` sidecar** beside it containing your resolved capture dates, GPS locations, named people and pets, titles, descriptions, and keywords. By default, exported media copies stay byte-identical to your originals; turn on **Write metadata into exported files** only if you also want EXIF/XMP tags embedded directly into writable exported copies (RAW files stay untouched either way, and your source library is never modified).',
          },
          {
            type: 'p',
            text: 'Target presets—including **Apple Photos through osxphotos import**, **Lightroom or a similar application**, **Google Photos**, and **Generic**—prefill sensible defaults when moving albums to another tool.',
          },
        ],
      },
      {
        id: 'what-to-back-up',
        heading: 'What to back up (and what to skip)',
        blocks: [
          {
            type: 'p',
            text: 'You only need to back up two things: your **original media folders** and your small **Minnex catalog folder** (`~/Minnex`). Model packs and thumbnail caches are large and completely disposable:',
          },
          {
            type: 'table',
            headers: ['Data', 'Location (macOS / Linux / Windows)', 'Back up?'],
            rows: [
              [
                '**Original photos, videos & tracks**',
                'Your own folders, external drives, or NAS shares',
                '**Yes — always.** This is your primary archive.',
              ],
              [
                '**Minnex catalog & profile** (`minnex.photos.sqlite`, albums, people, homes, trips, edits)',
                'macOS & Linux: `~/Minnex` · Windows: `%USERPROFILE%\\Minnex` · Headless Linux server: `/var/lib/minnex-photos`',
                '**Yes — always.** Small, irreplaceable SQLite state.',
              ],
              [
                '**Downloaded AI & map packs**',
                'macOS: `~/Library/Application Support/Minnex/Packs` · Linux: `~/.local/share/minnex/packs` · Windows: `%LOCALAPPDATA%\\Minnex\\Packs`',
                '**Skip.** Re-downloaded anytime from GitHub.',
              ],
              [
                '**Preview thumbnails & caches**',
                'macOS: `~/Library/Caches/Minnex` · Linux: `~/.cache/minnex` · Windows: `%LOCALAPPDATA%\\Minnex\\Cache` · Server: `/var/cache/minnex-photos`',
                '**Skip.** Rebuilt automatically on demand.',
              ],
            ],
          },
          {
            type: 'p',
            text: 'Moving your library to a new computer is straightforward: copy `~/Minnex/Photos` to the new machine (or point `MINNEX_PHOTOS_HOME` at the copied folder) and attach or mount your photo folders. See [Privacy & Local Data](/privacy/#folder-layout) for full storage and uninstall details.',
          },
        ],
      },
      {
        id: 'cli-api-mcp',
        heading: 'Staying portable with open schemas, CLI, HTTP API & MCP',
        blocks: [
          {
            type: 'p',
            text: 'Every Minnex catalog is plain SQLite documented by published JSON schemas at [/schemas/](/schemas/). For personal scripts, backups, or local assistants, `minnex-photos` includes a built-in CLI, a loopback-only JSON HTTP API (`127.0.0.1` with per-session bearer tokens), and a local Model Context Protocol (MCP) server (read-only by default):',
          },
          {
            type: 'code',
            lang: 'bash',
            code: `# Search your library from a terminal
minnex-photos search "cawdor"

# Add a folder to the library
minnex-photos add /path/to/folder

# Inspect available capabilities & schemas
minnex-photos capabilities --json

# Generate local OpenAPI 3.1.0 & Markdown API docs
minnex-photos docs --out ./minnex-api-docs

# Start the local loopback MCP server (read-only by default; scope with --allow)
minnex-photos mcp`,
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 8. /node/guides/compute-pool/
  // -------------------------------------------------------------------------
  {
    slug: 'compute-pool',
    app: 'node',
    path: '/node/guides/compute-pool/',
    markdownPath: '/node/guides/compute-pool.md',
    category: 'Local AI & Compute',
    shortTitle: 'Sharing Local GPU & CPU Compute (Compute Pool)',
    title: 'Sharing Local GPU & CPU Compute Across Computers (minnex.node)',
    pageTitle: 'Sharing Local GPU & CPU Compute with Compute Pool | Minnex Node Guides',
    description:
      'How to install standalone minnex.node or pair another computer via Settings → Compute Pool over your home network or Tailscale, sync AI models in one click, and pause or resume hardware usage anytime.',
    summary:
      'Pair a faster desktop or GPU over home Wi-Fi or Tailscale to speed up large imports using encrypted thumbnail batches—while originals stay on your library computer.',
    ogImage: 'og-node.png',
    ogImageAlt:
      'minnex.node card showing local AI and offline vector maps with an encrypted LAN diagram connecting a laptop and a home GPU or server.',
    related: ['headless-server', 'sharing-and-remote', 'export-and-backup'],
    sections: [
      {
        id: 'how-compute-pool-works',
        heading: 'How Compute Pool works across your computers',
        blocks: [
          {
            type: 'p',
            text: '{{photos}} runs automatically on a single laptop CPU or Apple Silicon machine with zero setup. When you import tens or hundreds of thousands of photos—or run your library on a quiet low-power Linux server or NAS—**Compute Pool** lets {{node}} borrow the GPU or desktop CPU of another computer you own.',
          },
          {
            type: 'ul',
            items: [
              '**Original photos never leave your library computer:** Only small, encrypted resized thumbnail batches are sent over your local network or Tailscale for AI stages (visual search, face & pet recognition, age clues, OCR, and meal tagging).',
              '**No shared storage mount needed:** The worker computer does not need access to your photo drives, NAS shares, or catalog database.',
              '**Built for the whole Minnex suite:** {{node}} is shared across {{photos}} and upcoming Minnex apps, so pairing your faster workstation once serves future apps too.',
            ],
          },
        ],
      },
      {
        id: 'enable-inbound',
        heading: 'Step 1: Enable inbound compute on the faster computer',
        blocks: [
          {
            type: 'p',
            text: 'Choose whichever matches the computer whose GPU or desktop CPU you want to share: **Option A** installs lightweight standalone {{node}} without any desktop app, while **Option B** uses the {{node}} already bundled inside {{photos}}.',
          },
          {
            type: 'h3',
            text: 'Option A: Standalone minnex.node (dedicated GPU workstation or Linux server)',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Install standalone minnex.node',
                text: 'Download the lightweight, Electron-free standalone installer for macOS, Windows, or Linux (`x64` or `arm64`) from [Download → Standalone minnex.node](/download/#minnex-node).',
              },
              {
                title: 'Enable inbound compute and create a pairing code (macOS & Windows)',
                text: 'Launch **Minnex Node** (or run `minnex-node open` in a terminal) to open its local browser dashboard. Turn on **`Allow paired computers to run AI jobs here`** under **Compute**, then generate a pairing code or invite link under **Network & Pairing**. When Windows or macOS asks for local network / firewall permission, click **Allow** (*Tillat* in Norwegian) — see the [Pairing & firewall guide](/guides/#pairing) if the other computer cannot reach it.',
              },
              {
                title: 'Or pair directly over SSH (headless Linux)',
                text: 'After installing the `.deb`, `.rpm`, Arch package, or standalone archive on Linux, start the user service and print a pairing URL, 8-character code, and ASCII QR directly in your terminal:',
              },
            ],
          },
          {
            type: 'code',
            lang: 'bash',
            caption: 'Enable the Linux user service and create a compute pairing invite over SSH',
            code: `systemctl --user enable --now minnex-node
minnex-node pair --allow-compute --computer-name "Studio Workstation"`,
          },
          {
            type: 'h3',
            text: 'Option B: Using minnex.photos (already installed on that computer)',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Open Settings → Compute Pool',
                text: 'Open {{photos}} (which already bundles {{node}}) on the faster computer and navigate to **`Settings → Compute Pool`**.',
              },
              {
                title: 'Turn on inbound compute sharing',
                text: 'In the **Inbound compute** card (*Share this computer’s GPU / CPU*), switch on **`Accept AI jobs from my other computers`**.',
              },
              {
                title: 'Generate a compute invite code',
                text: 'Click **`Generate compute invite code…`**. If Tailscale is active, use the **`Home network`** / **`Tailscale`** address switcher to choose the right route, then click **Copy compute invite** (or note the 8-character code).',
              },
            ],
          },
        ],
      },
      {
        id: 'connect-worker',
        heading: 'Step 2: Connect the worker from your library computer',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                title: 'Open Outbound compute on your library computer',
                text: 'On the laptop or server hosting your photo library, open **`Settings → Compute Pool`** and click **`Connect worker computer…`** inside the **Outbound compute** card.',
              },
              {
                title: 'Paste the compute invite link or code',
                text: 'Paste the compute invite link (or type the address and 8-character code), optionally give the worker a friendly name such as *Studio Workstation*, and click **Connect worker**.',
              },
              {
                title: 'Sync AI models in one click',
                text: 'In the **Active compute pool** list, if the worker shows missing models, click **`Sync AI models`** beside it. The worker downloads the matching SHA-256-verified packs automatically—no terminal commands required.',
              },
            ],
          },
        ],
      },
      {
        id: 'pause-and-tray',
        heading: 'Monitoring speed, pausing jobs & tray controls',
        blocks: [
          {
            type: 'p',
            text: 'Inside **`Settings → Compute Pool`**, the **Active compute pool** monitor shows live combined throughput (`photos/s`), remaining queue size with estimated time, and each computer’s current status:',
          },
          {
            type: 'ul',
            items: [
              '**Instant pause & resume:** Click **`Pause for 1 hour`** or **`Pause until resumed`** anytime you start a game, video edit, or call—paired workers stop and release GPU/CPU immediately until you click **`Resume`**.',
              '**Per-worker switches:** Toggle any single computer on or off without unpairing it, or click **Remove** to disconnect it permanently.',
              '**Background readiness & tray icon:** Under **Minnex Node service**, optionally enable **`Start Minnex Node automatically at sign-in`** and **`Show Minnex Node in system tray / menu bar`**, or click **`Open Node dashboard`** to inspect installed packs and hardware metrics.',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 9. /study/guides/historical-atlas/
  // -------------------------------------------------------------------------
  {
    slug: 'historical-atlas',
    app: 'study',
    path: '/study/guides/historical-atlas/',
    markdownPath: '/study/guides/historical-atlas.md',
    category: 'Atlas & Geography',
    shortTitle: 'The 12,000-Year Historical World Atlas',
    title: 'Exploring the 12,000-Year Offline Historical World Atlas',
    pageTitle: 'Historical World Atlas Guide | Minnex Study Guides',
    description:
      'How Minnex Study renders 12,000 years of global polities, 1:10m coastlines, terrain relief, historical cities, Pleiades ancient sites, and custom saved map areas completely offline.',
    summary:
      'Scrub from 10,000 BCE to today across every continent using offline borders, 1:10m coastlines, terrain relief, historical cities through time, Pleiades ancient sites, and saved map areas.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
    related: ['rulers-and-lineages', 'parallel-reading-and-journeys', 'library-notes-and-packs'],
    sections: [
      {
        id: 'global-scope',
        heading: 'Global history across every continent, from 10,000 BCE to today',
        blocks: [
          {
            type: 'p',
            text: 'The Historical Atlas in {{study}} is global by design. Asian, African, European, North American, Central American, Caribbean, South American, Oceanian, and Mediterranean histories are modeled as equally first-class regions across roughly **12,000 years** of human settlement and statecraft.',
          },
          {
            type: 'p',
            text: 'Drag the interactive era timeline smoothly year by year, or jump straight to curated era presets—*Early worlds*, *Bronze Age*, *Maurya & Han*, *Rome & Han*, *Tang world*, *Mongol century*, *Inca & Aztec*, *Age of empires*, and *Today*—to compare how distant civilizations evolved in the same century.',
          },
        ],
      },
      {
        id: 'polities-and-borders',
        heading: 'Historical polities, empires & border snapshots',
        blocks: [
          {
            type: 'p',
            text: 'Rather than freezing history into static textbook plates, {{study}} combines open historical boundary datasets so borders shift dynamically as you scrub time:',
          },
          {
            type: 'ul',
            items: [
              '**Cliopatria historical polities (CC BY 4.0):** Global imperial, royal, and regional boundaries spanning millennia—allowing you to click any highlighted territory to inspect its timeline, capital, rulers, and neighboring powers.',
              '**Offline OpenHistoricalMap boundaries:** Supplemental historical boundaries packed locally for offline browsing, with an optional live OpenHistoricalMap overlay when you choose to go online.',
              '**Deep-time context:** ArchaeoGLOBE land-use regions and p3k14c / IntCal20 archaeological radiocarbon snapshots provide grounding for prehistoric and Bronze Age centuries long before written chronicles.',
            ],
          },
        ],
      },
      {
        id: 'cartographic-craft',
        heading: 'Globe projection, 1:10m coastlines, rivers & terrain relief',
        blocks: [
          {
            type: 'p',
            text: 'At wide continental zoom levels, the atlas renders on a smooth **globe projection** so transcontinental trade routes, Mediterranean basins, and Eurasian empires retain honest proportions. Zooming in transitions smoothly into crisp regional detail:',
          },
          {
            type: 'dl',
            items: [
              {
                term: 'Natural Earth physical ground',
                detail: 'High-detail coastlines (up to 1:10m), lakes, major rivers, and land elevation built for crisp legibility offline.',
              },
              {
                term: 'Cartographic craft layers',
                detail: 'Toggle fine water lines, coastal ripples, graticule lines, subtle land-use shading, and map decals independently to match how much geographical detail you want on screen.',
              },
              {
                term: 'Terrain relief & elevation',
                detail: 'Optional Mapterhorn terrain hillshading brings mountain passes, river basins, and plateaus to life so military campaigns, trade corridors, and settlement patterns make immediate geographic sense.',
              },
            ],
          },
        ],
      },
      {
        id: 'cities-and-ancient-sites',
        heading: 'Historical cities through time & Pleiades ancient sites',
        blocks: [
          {
            type: 'p',
            text: 'Borders tell only half the story without the cities and roads inside them. {{study}} layers three complementary place datasets directly over the active century:',
          },
          {
            type: 'ul',
            items: [
              '**Cities through time (Reba et al., CC BY 4.0):** Six thousand years of urban population estimates (3700 BCE–2000 CE, combining Chandler and Modelski catalogs) so major capitals rise and recede accurately as you scrub the timeline.',
              '**Pleiades ancient places (CC BY):** Scholarly coordinates and historical place names across the ancient Mediterranean, Near East, North Africa, and West Asia.',
              '**Wikidata worldwide landmarks (CC0 1.0):** Castles, temples, harbors, archaeological sites, and historical centers across every continent.',
            ],
          },
        ],
      },
      {
        id: 'saved-areas-and-offline-packs',
        heading: 'Custom saved map areas & offline tile caching',
        blocks: [
          {
            type: 'p',
            text: 'Whenever you frame a region and century you want to revisit—such as the Eastern Mediterranean in 117 CE, Central Asia along the Silk Road in 750 CE, or the Valley of Mexico in 1480 CE—save it as a **Map Area** inside your local `~/Minnex/Study` workspace. Saved areas preserve coordinates, zoom, year, and active layers so you can jump straight back while reading or taking notes.',
          },
          {
            type: 'p',
            text: 'Core vector boundaries, coastlines, rivers, cities, and ancient sites live in SHA-256 verified offline packs installed from **Library**. Optional live overlays (Mapterhorn terrain, NASA GIBS imagery, or live OpenHistoricalMap tiles) cache automatically on disk within a configurable 2 GB LRU budget for reuse offline, and can be switched off completely in **Settings**.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 10. /study/guides/rulers-and-lineages/
  // -------------------------------------------------------------------------
  {
    slug: 'rulers-and-lineages',
    app: 'study',
    path: '/study/guides/rulers-and-lineages/',
    markdownPath: '/study/guides/rulers-and-lineages.md',
    category: 'Rulers & Dynasties',
    shortTitle: 'Rulers, Reign Mode & Royal Lineages',
    title: 'Following Rulers, Multi-Realm Reigns & Royal Lineage Graphs',
    pageTitle: 'Rulers, Reign Mode & Lineages Guide | Minnex Study Guides',
    description:
      'How to follow sovereigns across multi-snapshot border changes, concurrent personal unions, predecessor and successor timelines, and interactive Succession, Descent, and Family graphs in Minnex Study.',
    summary:
      'Enter Reign Mode to watch imperial and royal borders shift across a monarch’s lifetime, inspect concurrent personal unions, and navigate interactive Succession, Descent, and Family graphs.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
    related: ['historical-atlas', 'parallel-reading-and-journeys', 'library-notes-and-packs'],
    sections: [
      {
        id: 'entering-reign-mode',
        heading: 'Stepping into Reign Mode from the atlas or lineage graph',
        blocks: [
          {
            type: 'p',
            text: 'History is easiest to understand when borders and people stay connected. Selecting any monarch, emperor, caliph, shogun, or dynastic leader—whether from an atlas polity drawer, a text passage, or the **Lineage** workspace—activates **Reign Mode** directly on the Historical Atlas.',
          },
          {
            type: 'p',
            text: 'Reign Mode focuses the map around that sovereign’s lifetime and titles, displaying a calm top ruler navigation bar, highlighted imperial or royal territories, surrounding neighboring powers for context, and a docked right-hand ruler drawer with biographical facts, capitals, and lineage shortcuts.',
          },
        ],
      },
      {
        id: 'multi-snapshot-borders',
        heading: 'Following multi-snapshot border changes & Reign timeline stepping',
        blocks: [
          {
            type: 'p',
            text: 'Long reigns rarely kept static frontiers. When a ruler conquered provinces, signed treaties, or partitioned lands, **Reign Mode** switches the bottom timeline bar into **Reign** mode with visible snapshot markers for each recorded border phase during their rule:',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Inspect each border snapshot across the reign',
                text: 'Click or step across the snapshot dots along the Reign timeline to watch territories expand or contract while keeping the ruler focused on screen.',
              },
              {
                title: 'Compare against neighboring empires',
                text: 'Surrounding polities remain labeled in muted context so you immediately see which rival dynasties bordered the realm in that exact year.',
              },
              {
                title: 'Step straight to predecessors and successors',
                text: 'Use the **Predecessor** and **Successor** controls in the top ruler bar to walk forward or backward through an imperial line—watching borders evolve across centuries without losing your place on the map.',
              },
            ],
          },
        ],
      },
      {
        id: 'personal-unions',
        heading: 'Concurrent realms & multi-crown personal unions',
        blocks: [
          {
            type: 'p',
            text: 'Medieval and early modern sovereigns frequently ruled several distinct kingdoms, duchies, or counties at the same time. Instead of collapsing those titles into a single modern country label, {{study}} highlights **every concurrent realm** a ruler held simultaneously in the active year.',
          },
          {
            type: 'p',
            text: 'The ruler drawer lists each concurrent title alongside its active reign dates, plus birthplace and death-place markers pinned directly on the atlas—making complex personal unions across Europe, the Middle East, and Asia effortless to follow at a glance.',
          },
        ],
      },
      {
        id: 'lineage-graphs',
        heading: 'Interactive Succession, Descent & Family graphs',
        blocks: [
          {
            type: 'p',
            text: 'From any ruler drawer—or directly from the **Lineage** workspace—open an interactive dynastic graph centered on the person you are studying. Three complementary graph modes let you answer different historical questions cleanly:',
          },
          {
            type: 'table',
            headers: ['Graph mode', 'What it shows', 'Best used when…'],
            rows: [
              [
                '**Succession**',
                'Direct throne-to-throne chains of predecessors and successors across a polity or imperial office',
                'Tracing who held an office or crown in order, even when rule passed across competing dynasties or usurpers',
              ],
              [
                '**Descent**',
                'Multi-generation parent-to-child dynastic trees flowing cleanly across branches and cadet houses',
                'Following how an imperial or royal family expanded across generations and branched into neighboring realms',
              ],
              [
                '**Family**',
                'Immediate and extended kinship around the selected figure—parents, spouses, siblings, and children—with cross-house marriage ties',
                'Understanding political alliances, marriage treaties, succession crises, and intersecting royal houses',
              ],
            ],
          },
          {
            type: 'p',
            text: 'Graphs arrange themselves smoothly with spring-organized layouts so dense multi-generation dynasties stay legible without overlapping labels. Click any node to inspect parents, spouses, children, and reign dates in the right-hand card, then click **Explore reign on map** to jump straight back to that ruler’s borders on the Historical Atlas.',
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 11. /study/guides/parallel-reading-and-journeys/
  // -------------------------------------------------------------------------
  {
    slug: 'parallel-reading-and-journeys',
    app: 'study',
    path: '/study/guides/parallel-reading-and-journeys/',
    markdownPath: '/study/guides/parallel-reading-and-journeys.md',
    category: 'Reading & Journeys',
    shortTitle: 'Parallel Reading & Literary Journeys',
    title: 'Parallel Reading Across Original Scripts & Literary Journeys on the Atlas',
    pageTitle: 'Parallel Reading & Journeys Guide | Minnex Study Guides',
    description:
      'Compare original scripts and translations side by side with synchronized scrolling, live TEI P5 / Linked Places entity highlighting, cross-book appearances, and era-accurate numbered journey maps.',
    summary:
      'Read Ancient Greek, Old Norse, Icelandic, Latin, and modern translations side by side with live person and place highlighting, cross-book links, and simplified forward vs full journey routes on historical borders.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
    related: ['historical-atlas', 'rulers-and-lineages', 'library-notes-and-packs'],
    sections: [
      {
        id: 'parallel-columns',
        heading: 'Comparing original scripts & translations side by side',
        blocks: [
          {
            type: 'p',
            text: 'Translations inevitably interpret idioms, place names, and nuance. In **Reading**, you can open two or more editions of the same work side by side with synchronized navigation—for example, Homer’s *Odyssey* in Ancient Greek right next to Murray’s or Butler’s English translation, an Old Norse Edda or Icelandic saga beside Norwegian or English, or Latin histories paired with modern editions.',
          },
          {
            type: 'ul',
            items: [
              '**Non-Latin scripts built in:** Original polytonic Ancient Greek, Old Norse, Icelandic, Latin, and modern European languages render crisply side by side with clean book, chapter, and section alignment.',
              '**Color-coded highlights & docked study notes:** Mark passages across original scripts and translations with distinct highlighter colors and keep linked Markdown notes docked right beside the text, with matching color-coded marks and one-click jumps to passages or the atlas.',
              '**Zero cloud required:** Once installed from Library, every edition and its full-text search index live locally on your disk.',
              '**Flexible shelf:** Library includes over 250 public-domain classical epics, histories, chronicles, Norse sagas, travelogues, historical novels, and optional scripture editions—install only the titles and languages you want.',
            ],
          },
        ],
      },
      {
        id: 'entity-highlighting',
        heading: 'Live entity highlighting & cross-book appearances',
        blocks: [
          {
            type: 'p',
            text: 'Supported works pair with verified **names packs** (also exported and validated against **TEI P5** and **World Historical Gazetteer Linked Places Format** standards). Rather than cluttering pages with pop-ups or shipping copyrighted commentary, names packs calmly underline recurring **people**, **places**, **events**, and **groups** directly in the text.',
          },
          {
            type: 'p',
            text: 'Clicking any underlined name—such as *Odysseus*, *Troy*, *Ithaca*, *Alexander*, or *Babylon*—opens an integrated context drawer showing:',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Cross-book appearances across your library',
                text: 'See every other chapter or installed work that mentions the same historical figure, city, or people group, and jump straight to those passages.',
              },
              {
                title: 'One-click jump to the Historical Atlas',
                text: 'Open the place directly on the map tuned to the century of the work you are reading, with contemporary borders and nearby ancient sites already visible.',
              },
              {
                title: 'Optional external reference previews',
                text: 'When online and enabled in Settings, preview the linked Wikipedia, Wikidata, Pleiades, or Seshat entry right beside the text without opening a browser tab.',
              },
            ],
          },
        ],
      },
      {
        id: 'literary-journeys',
        heading: 'Tracing literary & historical journeys on era-accurate borders',
        blocks: [
          {
            type: 'p',
            text: 'Campaigns, voyages, and chronicles make far more sense when you can see the terrain and empires the travelers actually crossed. In **People & places**, selecting a documented or literary journey plots the route straight onto the **Historical Atlas** at the exact era of the narrative—such as Alexander the Great’s march from Asia Minor and Egypt through Babylon into Persia and India over 330 BCE borders, or Odysseus’s Mediterranean voyage.',
          },
          {
            type: 'dl',
            items: [
              {
                term: 'Simplified forward numbered routes',
                detail: 'By default, {{study}} condenses repeated backtracking into a clean, readable forward sequence (`1 → 2 → 3…`) so the sweep of a campaign or voyage is immediately clear at a glance.',
              },
              {
                term: 'Full-route toggle',
                detail: 'Need every single mention, detour, and return leg recorded in the text? Flip the **Full route** toggle to expand every geographic mention along the chronology.',
              },
              {
                term: 'Passage-linked stops',
                detail: 'Every numbered waypoint stays linked directly back to the exact book and passage where it appears—click any stop on the map to read the source lines right beside the geography.',
              },
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  // 12. /study/guides/library-notes-and-packs/
  // -------------------------------------------------------------------------
  {
    slug: 'library-notes-and-packs',
    app: 'study',
    path: '/study/guides/library-notes-and-packs/',
    markdownPath: '/study/guides/library-notes-and-packs.md',
    category: 'Library, Notes & Automation',
    shortTitle: 'Library Packs, Local Notes & CLI/MCP',
    title: 'Selective SHA-256 Open Packs, Plain Local Notes & CLI/MCP Automation',
    pageTitle: 'Library Packs, Notes & CLI/MCP Guide | Minnex Study Guides',
    description:
      'How Minnex Study verifies open text and atlas packs with SHA-256 hashes, preserves upstream licenses, keeps your highlights and Markdown notes in ~/Minnex/Study, enforces opt-in online previews, and exposes a local CLI, HTTP API, and MCP server.',
    summary:
      'Install only the public-domain works and open map datasets you want with SHA-256 verification, keep plain local Markdown notes in ~/Minnex/Study, control online lookups strictly, and automate via local CLI, HTTP, and MCP.',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
    related: ['historical-atlas', 'rulers-and-lineages', 'parallel-reading-and-journeys'],
    sections: [
      {
        id: 'selective-library',
        heading: 'Building your offline shelf selectively in Library',
        blocks: [
          {
            type: 'p',
            text: '{{study}} never forces a giant monolithic download. Open **Library** to pick only the historical atlas layers, gazetteers, and public-domain works you actually want—spanning classical epics, ancient and medieval histories, Norse and Icelandic sagas, chronicles, expedition travelogues, historical novels, and optional scripture editions.',
          },
          {
            type: 'p',
            text: 'Before any download starts, Library displays the exact upstream publisher, pinned version, license terms, download size, and required disk space. Every file is verified against a pinned **SHA-256** checksum before entering your local pack store, and packs can be removed anytime to reclaim space without touching your personal notes or highlights.',
          },
        ],
      },
      {
        id: 'open-data-licenses',
        heading: 'Upstream open-data sources & transparent attribution',
        blocks: [
          {
            type: 'p',
            text: 'Every map ground, historical border pack, gazetteer, and names pack in {{study}} comes from verifiable public-domain or open-licensed scholarship, preserving full attribution directly inside the app:',
          },
          {
            type: 'table',
            headers: ['Dataset / Standard', 'Role in Minnex Study', 'License'],
            rows: [
              ['**Natural Earth**', '1:10m–50m coastlines, land, lakes, rivers, and physical base', 'Public Domain'],
              ['**Cliopatria**', 'Global historical polities and shifting borders across millennia', 'CC BY 4.0'],
              ['**OpenHistoricalMap**', 'Offline boundary layers, map lettering, and optional live historical overlay', 'CC0 1.0 (style) / CC0 & ODbL (tiles)'],
              ['**Pleiades 4.1**', 'Ancient Mediterranean, Near Eastern, and West Asian places', 'CC BY'],
              ['**Reba et al. (2016)**', '6,000 years of historical city coordinates & populations (3700 BCE–2000 CE)', 'CC BY 4.0'],
              ['**Wikidata**', 'Rulers, dynasties, realms, landmarks, and historical person identifiers', 'CC0 1.0'],
              ['**ArchaeoGLOBE & p3k14c**', 'Deep-time land use and archaeological radiocarbon context', 'CC0 / CC BY 4.0'],
              ['**Mapterhorn & NASA GIBS**', 'Optional online hillshade relief and satellite composites (cached locally)', 'Open attribution'],
              ['**TEI P5 & Linked Places Format**', 'Schema validation for open work names packs', 'CC BY 3.0 / BSD'],
            ],
          },
        ],
      },
      {
        id: 'local-storage-and-notes',
        heading: 'Plain Markdown notes & open SQLite inside `~/Minnex/Study`',
        blocks: [
          {
            type: 'p',
            text: 'Your highlights, study lists, collections, reading progress, saved map areas, and personal notes belong in plain local files you control forever. {{study}} follows the shared Minnex storage contract so backing up your irreplaceable work is simple:',
          },
          {
            type: 'table',
            headers: ['Storage class', 'Location', 'Backup advice'],
            rows: [
              [
                '**Personal workspace** (plain Markdown notes, highlights, collections, study lists, reading state, saved map areas)',
                '`~/Minnex/Study` (`%USERPROFILE%\\Minnex\\Study` on Windows)',
                '**Back this up.** Small, human-readable, irreplaceable user state.',
              ],
              [
                '**Installed open packs** (books, names packs, historical borders, gazetteers)',
                'Shared Minnex pack store (`MINNEX_PACKS_DIR` or OS default)',
                '**Skip backup.** Re-downloadable and SHA-256 verified anytime.',
              ],
              [
                '**Derived indexes & map tile cache**',
                '`~/Library/Caches/Minnex/Study`, `%LOCALAPPDATA%\\Minnex\\Study\\Cache`, or `~/.cache/minnex/study`',
                '**Disposable.** Capped at 2 GB LRU and rebuilt automatically.',
              ],
            ],
          },
          {
            type: 'p',
            text: 'Uninstalling {{study}} never deletes `~/Minnex/Study`. You can open your Markdown notes in any text editor, commit them to a private Git repository, or include them in your ordinary disk backups.',
          },
        ],
      },
      {
        id: 'opt-in-online-previews',
        heading: 'Strict opt-in online previews & zero telemetry',
        blocks: [
          {
            type: 'p',
            text: 'Out of the box, {{study}} has no user accounts, no cloud sync, no analytics, and no crash reporting. Network requests happen strictly when you trigger or enable a specific option:',
          },
          {
            type: 'ul',
            items: [
              '**Library installs & updates:** Only when you install or update packs you select in Library.',
              '**Source previews:** Opening an external **Wikipedia**, **Wikidata**, **Pleiades**, or **Seshat** preview fetches only that public entry; turn off in **Settings** for zero external lookups.',
              '**Optional live map layers:** Online Mapterhorn terrain, NASA GIBS imagery, and live OpenHistoricalMap overlays can be disabled completely in **Settings** for 100% air-gapped offline study.',
            ],
          },
        ],
      },
      {
        id: 'cli-http-mcp',
        heading: 'Built-in CLI, loopback HTTP API & local MCP server',
        blocks: [
          {
            type: 'p',
            text: 'Every study operation available to scripts or local assistants is exposed as a typed capability over three local interfaces bound strictly to loopback (`127.0.0.1`) with per-session tokens—matching {{photos}} and {{user}}:',
          },
          {
            type: 'code',
            lang: 'bash',
            caption: 'Local CLI & stdio MCP examples for Minnex Study',
            code: `# List available study capabilities (study.<noun>.<verb>)
minnex-study capabilities

# Search installed works from the terminal
minnex-study call study.corpora.list '{"query":"Odyssey"}'

# Run the local stdio MCP server for desktop or coding assistants
minnex-study mcp`,
          },
          {
            type: 'p',
            text: 'When the desktop app is closed, `minnex-study call` starts a temporary local server for the request and exits cleanly, while `minnex-study mcp` automatically stops after a brief idle period so the desktop app can reopen your data folder without lock conflicts.',
          },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// FAQs (Rendered as semantic HTML + clean .md + Schema.org FAQPage JSON-LD)
// ---------------------------------------------------------------------------

export const FAQS = {
  general: {
    id: 'general',
    path: '/faq/',
    markdownPath: '/faq.md',
    title: 'Minnex FAQ',
    pageTitle: 'Frequently Asked Questions | Minnex',
    description:
      'Answers to common questions about Minnex: local-first privacy, why Minnex reads ordinary folders on disk, upcoming suite apps, open SQLite and JSON schemas, and licensing.',
    lede:
      'General questions about the Minnex suite, local data ownership, privacy guarantees, open formats, and licensing. Looking for questions specific to your photo library? See the [minnex.photos FAQ](/photos/faq/).',
    ogImage: 'og-privacy.png',
    ogImageAlt:
      'Minnex privacy card stating Your files stay in place. Your data stays on your hardware. With pills for Read-only originals, Zero telemetry, and Open SQLite & JSON.',
    categories: [
      {
        id: 'about-minnex',
        heading: 'About Minnex & Local Ownership',
        items: [
          {
            question: 'What is Minnex?',
            paragraphs: [
              'Minnex is a suite of local-first personal software built in Norway. It runs on your own computers, reads your existing files in place, and helps you organize, search, and revisit decades of personal records without cloud accounts or subscriptions.',
              'The first application is {{photos}} (for personal photo, video, GPS timeline, and workout archives), paired with {{node}} for optional local AI and offline vector maps.',
            ],
          },
          {
            question: 'Why does Minnex read folders on disk instead of importing files into a cloud or proprietary vault?',
            paragraphs: [
              'Files stored in ordinary folders on your own drives remain yours forever. You can back them up with any tool you trust, browse them in Finder, Explorer, or a Linux shell, and open them with other apps at any time.',
              'Reading your folders strictly read-only means Minnex never alters, renames, or locks away your originals—and there is zero migration lock-in if you ever decide to stop using Minnex.',
            ],
          },
          {
            question: 'Does Minnex require an account, send telemetry, or contact a cloud server?',
            paragraphs: [
              'No. Minnex has no user accounts, no cloud backend, no usage analytics, and no crash telemetry. Out of the box it makes zero outbound network requests.',
              'External connections happen only when you explicitly trigger an optional feature: downloading optional AI or map packs from GitHub (`Minnexapp/model-packs`), turning on optional historical weather lookup (which coarsens locations to a `0.05° × 0.05°` grid and 14–31 day windows via Open-Meteo), or checking GitHub Releases for updates. See [Privacy & Local Data](/privacy/) for full details.',
            ],
          },
          {
            question: 'Why does Windows or macOS show a firewall or Local Network prompt when pairing a phone—and what if I clicked Cancel?',
            paragraphs: [
              'Out of the box, Minnex only listens on your own computer. When you turn on **Library Sharing** or **Compute Pool**, Windows (**Windows Security Alert**) or macOS (**Local Network**) asks once before letting phones, tablets, or other devices on your home Wi-Fi connect. Click **Allow** (*Tillat* in Norwegian) on the left on Windows—not **Cancel** (*Avbryt*)—or **Allow** on macOS.',
              'If you clicked **Cancel** or **Don’t Allow** by mistake, or if your phone cannot load `.local` (for example due to a *Public* Wi-Fi profile or router AP / Client isolation), follow the illustrated recovery steps for Windows, macOS, and Linux in [Pairing a phone or tablet (Firewall & Network permissions)](/guides/#pairing).',
            ],
          },
          {
            question: 'What happens to my files if I uninstall Minnex?',
            paragraphs: [
              'Your original folders and files are completely untouched because Minnex never modified or moved them. You can uninstall the application via your operating system’s standard uninstall method anytime, and optionally keep or delete your `~/Minnex` catalog folder independently.',
            ],
          },
        ],
      },
      {
        id: 'suite-and-open-data',
        heading: 'The Minnex Suite, Open Schemas & Licensing',
        items: [
          {
            question: 'What other apps are planned for the Minnex suite?',
            paragraphs: [
              '{{photos}} is the first application in a broader local-first suite. Additional private apps for other personal records—such as health/workouts, notes, and everyday life timelines—are planned over time under the same zero-cloud principles.',
            ],
          },
          {
            question: 'How do multiple Minnex apps work together without a cloud?',
            paragraphs: [
              'Every Minnex app works completely standalone. When you install more than one Minnex app on the same computer, they can share local context (such as people, homes, or workouts via {{user}} and local AI compute via {{node}}) directly on your own machine—still with zero accounts and zero cloud sync.',
            ],
          },
          {
            question: 'What formats and schemas does Minnex use for its own databases?',
            paragraphs: [
              'Catalogs, people, homes, albums, trips, and user facts are stored locally in plain **SQLite** databases governed by open JSON schemas published at [/schemas/](/schemas/) and in the MIT-licensed [`ZarK/minnex.core`](https://github.com/ZarK/minnex.core) repository. You can query, back up, or export your data at any time.',
            ],
          },
          {
            question: 'Is Minnex free, and how is it licensed?',
            paragraphs: [
              'Yes—{{photos}}, {{node}}, and {{user}} are free and open source under **AGPL-3.0-or-later**. Shared schemas and client libraries in {{core}} are licensed under **MIT**. Optional first-party trained weights (such as the Face Age v2 pack) are published under **CC-BY-NC-4.0** for personal and non-commercial use. Organizations needing a commercial license can contact [licensing@minnex.app](mailto:licensing@minnex.app). See [Open-Source Notices](/notices/) for complete third-party attributions.',
            ],
          },
          {
            question: 'Where can I find answers specific to minnex.photos?',
            paragraphs: [
              'Visit the [minnex.photos FAQ](/photos/faq/) for questions about read-only safety, using {{photos}} alongside Immich, Nextcloud, Lightroom, or Synology Photos, offline drives, sharing, Tailscale, headless servers, and hardware—or browse the [Guides Hub](/guides/) for step-by-step workflows.',
            ],
          },
        ],
      },
    ],
  },

  photos: {
    id: 'photos',
    path: '/photos/faq/',
    markdownPath: '/photos/faq.md',
    title: 'minnex.photos FAQ',
    pageTitle: 'Minnex Photos FAQ | Minnex',
    description:
      'Frequently asked questions about minnex.photos: read-only safety, zero upfront cleanup, working alongside Immich, Nextcloud, Synology Photos, PhotoPrism, DigiKam, and Lightroom, offline drives, deduplication, family sharing, Tailscale, headless Linux servers, Compute Pool, and troubleshooting.',
    lede:
      'Practical answers about how {{photos}} handles your files, works alongside other photo tools, shares across phones and family devices, and runs on laptops, desktops, and Linux servers. For suite-wide questions, see the [Minnex General FAQ](/faq/).',
    ogImage: 'og-photos.png',
    ogImageAlt:
      'minnex.photos card reading Every photo, place, and person. Organized locally. Beside framed vintage prints and Scottish travel photographs.',
    categories: [
      {
        id: 'files-and-safety',
        heading: 'Files, Read-Only Safety & Deduplication',
        items: [
          {
            question: 'Does minnex.photos modify, rename, or move my original photos?',
            paragraphs: [
              'No. Source folders are strictly read-only. {{photos}} never writes EXIF or XMP into your original files, never renames files, and never rearranges your folders.',
              'All dates, places, albums, face names, and edits are stored in your local SQLite catalog (`~/Minnex/Photos`). Whenever you want copies with updated metadata written into `.xmp` sidecars (or optionally embedded into exported copies), use the [Export sheet](/photos/guides/export-and-backup/) to write to a separate folder while originals stay untouched.',
            ],
          },
          {
            question: 'Do I need to organize my folders or clean up duplicates before importing?',
            paragraphs: [
              'No. Point {{photos}} directly at your existing folders, old backup drives, NAS shares, and cloud exports right as they are today. Duplicate copies, RAW+JPEG pairs, Live Photo clips, and resized chat copies are grouped automatically inside your library without deleting anything on disk.',
              'If you later want a single clean, deduplicated folder tree on a fresh drive, you can export one anytime using **Original folders**, **By album**, or **Custom template** layouts. See [Gathering Existing Photo Folders & Archives](/photos/guides/imports-and-archives/).',
            ],
          },
          {
            question: 'How does deduplication work across scattered drives and backups?',
            paragraphs: [
              '{{photos}} separates **file deduplication** from **similarity stacking** so distinct shots are never aggressively merged:',
              '**Copy deduplication (automatic, read-only):** Identifies copies of the *same* photo—exact file matches, RAW+JPEG camera pairs, Live Photo motion clips, Picasa `.picasaoriginals` edited pairs, and smaller resized copies saved back from chat apps—and displays the sharpest version while keeping every underlying file untouched on disk.',
              '**Stack slider (live view control for distinct photos):** Camera bursts, near-simultaneous takes, look-alike reframes, and broader related scenes stay separate distinct photos. Use the live **Stack slider** (`Photos → Bursts → Moments → Look-alikes → Scenes`) anytime to choose how tightly they fold in your grid, with the sharpest open-eyed frame automatically picked as the cover.',
            ],
          },
          {
            question: 'What happens when I unplug an external hard drive or disconnect from my NAS?',
            paragraphs: [
              'Your library stays browsable offline. Cached thumbnails, dates, places, offline maps, people, trips, albums, and search results remain available even while the drive is unplugged. Viewing full-resolution originals or exporting files from that drive simply resumes once you plug it back in or reconnect to your NAS.',
            ],
          },
          {
            question: 'How does minnex.photos handle cloud-synced folders (Dropbox, OneDrive, iCloud Drive, Google Drive, Proton Drive, Jottacloud)?',
            paragraphs: [
              'Locally synced files inside those folders import and index normally, strictly read-only. Online-only placeholder files (macOS File Provider dataless files and Windows Files On-Demand / Smart Sync placeholders) are **never downloaded automatically** during a scan—{{photos}} inspects their OS placeholder attributes without reading file bytes, badges them **In the cloud**, and notes the count in **Activity** so a scan never unexpectedly fills your disk.',
              'When you want those online-only photos indexed, either open **Activity → Folders** (which shows the exact file count and required disk space and downloads them only after you confirm) or mark the folder **Keep Downloaded** / **Always keep on this device** in Finder or File Explorer so they import automatically on the next scan. For cloud-only archives that are not mirrored locally (such as Jottacloud Archive/Backup), sync or copy them to a local folder or NAS first (for example via Jottacloud sync or `rclone`). Keep the `~/Minnex` catalog folder itself outside cloud-synced folders to avoid SQLite sync conflicts. See [Gathering Existing Photo Folders & Archives](/photos/guides/imports-and-archives/#cloud-synced-folders).',
            ],
          },
        ],
      },
      {
        id: 'alongside-other-tools',
        heading: 'Using minnex.photos Alongside Other Photo Tools',
        items: [
          {
            question: 'Can I use minnex.photos alongside Immich, Nextcloud, Synology Photos, or PhotoPrism?',
            paragraphs: [
              'Yes. Because {{photos}} reads plain folders on disk strictly read-only, it works cleanly alongside existing self-hosted photo or sync platforms without interfering with their databases or file layouts.',
              'For example, you can keep using Nextcloud Auto Upload, Synology Photos, or an Immich or PhotoPrism external library folder for phone uploads and web sharing, and point {{photos}} read-only at the same folders on your server, NAS mount, or synced desktop drive.',
            ],
          },
          {
            question: 'Can I use minnex.photos alongside Lightroom Classic, DigiKam, or Apple Photos?',
            paragraphs: [
              'Yes. Keep editing and culling in Lightroom Classic or DigiKam—turn on `.xmp` sidecar writing in those tools and {{photos}} will read your ratings, titles, descriptions, keywords, dates, GPS, and face regions automatically while leaving your RAW files and catalogs untouched.',
              'With Apple Photos on macOS, [`osxphotos`](/photos/guides/apple-photos/) can maintain an incremental local mirror on disk (preserving albums, favorites, edits, Live Photos, and named faces) that {{photos}} watches read-only—and you can export albums back to Apple Photos anytime using the **Apple Photos through osxphotos import** preset.',
            ],
          },
        ],
      },
      {
        id: 'sharing-and-remote',
        heading: 'Phones, Family Sharing, Desktop Client & Tailscale',
        items: [
          {
            question: 'How do I view my library on a phone, tablet, or another computer?',
            paragraphs: [
              'Turn on network access under **`Settings → Library Sharing`** and click **Connect phone or browser** to generate a QR code and 8-character pairing code for phones, tablets, and web browsers on your home Wi-Fi.',
              'On another Mac, Windows, or Linux computer, open the {{photos}} desktop app and choose **`Connect to another computer`** to discover your library on the local network (or connect via Tailscale) with pinned TLS `SHA-256` verification and OS keychain storage. See [Sharing with Phones, Family & Tailscale](/photos/guides/sharing-and-remote/).',
            ],
          },
          {
            question: 'My phone cannot connect when pairing, or I clicked Cancel on the firewall prompt—how do I fix it?',
            paragraphs: [
              'On Windows, click **Allow** (*Tillat* in Norwegian) on the left of the **Windows Security Alert**—not **Cancel** (*Avbryt*). If you clicked Cancel by mistake, open **Start → Windows Security → Firewall & network protection → Allow an app through firewall**, click **Change settings**, check **Private** for **Minnex Photos** (and `minnex-node` if listed), and confirm your home Wi-Fi is set to **Private network**.',
              'On macOS, re-enable **Minnex Photos** under **System Settings → Privacy & Security → Local Network**. If `.local` still does not load, try the **Wi-Fi IP (`192.168.x.x`)** tab in Settings, or use Tailscale if your router enables AP / Client isolation. See the illustrated per-OS walkthrough in [Pairing a phone or tablet (Firewall & Network permissions)](/guides/#pairing).',
            ],
          },
          {
            question: 'Can family members browse the same library, and can I revoke a device?',
            paragraphs: [
              'Yes. Pair each household phone, tablet, or laptop separately and give each one a clear name under **Authorized phones & browsers** (for example *Emma’s iPhone*). You can rename or click **Revoke access** on any individual device anytime without affecting anyone else.',
            ],
          },
          {
            question: 'Can I access my library away from home without port forwarding?',
            paragraphs: [
              'Yes. Install [Tailscale](https://tailscale.com/) on your library computer and on your phone or laptop. When Tailscale is running, **`Settings → Library Sharing`** detects it automatically and shows a **`Tailscale`** address switcher right next to **`Home network`**, letting you pair and browse privately over WireGuard from anywhere with zero open router ports.',
            ],
          },
        ],
      },
      {
        id: 'servers-hardware-ai',
        heading: 'Headless Servers, Hardware & Local AI',
        items: [
          {
            question: 'Can I run minnex.photos on a headless Linux server or NAS?',
            paragraphs: [
              'Yes. `Minnex.Photos.Server` provides native Electron-free `.deb`, `.rpm` (with `firewalld` XML), and Arch `.pkg.tar.zst` / `PKGBUILD` packages for both `x64` and `arm64`, with a hardened `systemd` unit (`minnex-photos-server.service`) and `minnex-photos pair` for ASCII QR pairing right over SSH. See the [Headless Linux Server Guide](/photos/guides/headless-server/).',
            ],
          },
          {
            question: 'Do I need a dedicated GPU to run minnex.photos?',
            paragraphs: [
              'No. Every desktop installer includes {{node}} configured to run smoothly on everyday laptop CPUs and Apple Silicon, and every local AI pack is optional—you can choose **Minimal (0 MB)** for pure fast file, timeline, and metadata browsing without any AI models.',
              'If you do own a faster desktop, GPU workstation, or Linux server on your home network or Tailscale, you can install [standalone minnex.node](/download/#minnex-node) (without needing {{photos}} on that machine) or pair another computer running {{photos}} in **`Settings → Compute Pool`** to accelerate large initial imports using encrypted thumbnail batches while originals remain on your library machine. See the [Compute Pool Guide](/node/guides/compute-pool/).',
            ],
          },
          {
            question: 'What are the system requirements (OS, RAM, and disk space)?',
            paragraphs: [
              '{{photos}} runs on **macOS 13 (Ventura) or newer** (`arm64` / `x64`), **Windows 10/11** (`x64` / `arm64`), and **64-bit Linux** (`x64` / `arm64`, desktop or headless). **8 GB RAM** is the minimum; **16 GB or more** is recommended for libraries above 100,000 items or running local AI passes alongside other work.',
              'Your original photo files stay where they already are. On the machine running {{photos}}, plan roughly **1–2 GB per 100,000 photos** for the SQLite catalog and preview thumbnails, plus **0 MB (Minimal)** to **~4 GB (Full)** for optional local AI models and regional offline maps. See [System requirements on the Download page](/download/#system-requirements).',
            ],
          },
          {
            question: 'Which photo, RAW, video, and GPS track formats are supported?',
            paragraphs: [
              '{{photos}} supports over 160 photo, RAW, video, animated, editor, vector, and sidecar extensions—including 1,200+ camera RAW models—plus GPS timelines (Rond, Arc, Google Maps Timeline, OwnTracks, GPSLogger) and workouts (`.gpx`, `.fit`, `.tcx`, `.sml`, including gzipped `.fit.gz`/`.gpx.gz`/`.tcx.gz`). Browse every media extension at [/formats/](/formats/) and track formats in the [GPS Timelines & Workouts Guide](/photos/guides/routes-and-workouts/).',
            ],
          },
        ],
      },
      {
        id: 'installation-troubleshooting',
        heading: 'Installation, Permissions & Feedback',
        items: [
          {
            question: 'Windows showed “Windows protected your PC” during installation—what should I do?',
            paragraphs: [
              'Click the underlined **More info** link on the left, then click **Run anyway** once it appears. {{photos}} is a free open-source beta without a paid Windows signing certificate yet, and every release publishes `SHA256SUMS.txt` on GitHub Releases so you can verify your downloaded installer checksum before running it.',
            ],
          },
          {
            question: 'macOS asked for folder permissions or cannot read an external drive—how do I fix it?',
            paragraphs: [
              'Allow access when macOS prompts for Desktop, Documents, Photos, or Removable Volumes. If you previously clicked Don’t Allow, open **System Settings → Privacy & Security → Files and Folders** (or **Full Disk Access** for external drives and NAS shares) and enable {{photos}}.',
            ],
          },
          {
            question: 'Where can I report a bug or request support for a camera or track format?',
            paragraphs: [
              'Open an issue on [GitHub (`ZarK/minnex.photos`)](https://github.com/ZarK/minnex.photos/issues) with your operating system, {{photos}} version, and a short description of what happened (or the file extension / device model you would like supported). For security reports, follow the private reporting instructions in `SECURITY.md` in the repository.',
            ],
          },
        ],
      },
    ],
  },

  study: {
    id: 'study',
    path: '/study/faq/',
    markdownPath: '/study/faq.md',
    title: 'minnex.study FAQ',
    pageTitle: 'Minnex Study FAQ | Minnex',
    description:
      'Frequently asked questions about minnex.study: historical world atlas data sources, rulers and royal lineages, non-Latin parallel reading and journeys, offline operation, pack sizes, local Markdown notes, privacy, and Beta release details.',
    lede:
      'Answers about how {{study}} models 12,000 years of world history, connects rulers and royal lineages to shifting borders, handles parallel reading across scripts and literary journeys, stores plain local Markdown notes, and works offline. See also the [minnex.study guides](/study/guides/) and the [Minnex General FAQ](/faq/).',
    ogImage: 'og-study.png',
    ogImageAlt:
      'minnex.study Beta card reading 12,000 years of empires, rulers, and classic works, beside screenshots of Alexander’s 330 BCE journey on the historical world atlas, interactive royal lineage graph, and parallel Greek and English Odyssey.',
    categories: [
      {
        id: 'atlas-and-sources',
        heading: 'Historical Atlas, Data Sources & Pack Sizes',
        items: [
          {
            question: 'What regions and centuries does the Historical World Atlas cover?',
            paragraphs: [
              'The atlas spans roughly **10,000 BCE to today** and treats every world region equally: Asia, Africa, Europe, North and South America, Central America, the Caribbean, Oceania, and the Mediterranean are all first-class parts of the timeline.',
              'At wide zoom it renders on a curved globe projection; zooming in reveals 1:10m coastlines, rivers, terrain relief, Cliopatria and OpenHistoricalMap borders, historical cities through time (3700 BCE–2000 CE), Pleiades ancient places, and worldwide Wikidata landmarks. See the [Historical World Atlas guide](/study/guides/historical-atlas/).',
            ],
          },
          {
            question: 'Where do the historical borders, cities, ancient sites, and lineage datasets come from—and how are they licensed?',
            paragraphs: [
              '{{study}} relies on open public-domain and Creative Commons datasets, preserving exact upstream attribution directly inside Library and map credits:',
              '**Natural Earth** (Public Domain) for coastlines, lakes, rivers, and physical ground; **Cliopatria** (CC BY 4.0) for historical polities and borders; **OpenHistoricalMap** (CC0 style / CC0 & ODbL live tiles) for offline historical boundaries and optional live overlays; **Pleiades** (CC BY) for ancient places; **Reba et al.** (CC BY 4.0) for 6,000 years of historical cities; **Wikidata** (CC0 1.0) for rulers, dynasties, realms, landmarks, and people; and **ArchaeoGLOBE** and **p3k14c / IntCal20** (CC0 / CC BY 4.0) for deep-time context.',
            ],
          },
          {
            question: 'How large are the downloads, and do I have to install everything at once?',
            paragraphs: [
              'No—every book, names pack, and atlas layer is modular and selective. Before installing anything in **Library**, {{study}} shows exact download size, unpacked disk space, upstream publisher, license, and pinned **SHA-256** checksum.',
              'Core historical boundaries, cities, ancient sites, and individual public-domain works are lightweight (typically a few megabytes to tens of megabytes per pack), while optional online terrain and satellite tiles cache locally within a configurable 2 GB LRU budget. You can remove installed packs anytime without deleting your personal notes.',
            ],
          },
        ],
      },
      {
        id: 'rulers-and-lineages',
        heading: 'Rulers, Reign Mode & Royal Lineages',
        items: [
          {
            question: 'How does Reign Mode handle multi-realm personal unions and shifting borders?',
            paragraphs: [
              'Selecting any sovereign enters **Reign Mode**, which highlights **every concurrent territory** that ruler governed simultaneously—even across multiple kingdoms, duchies, or imperial crowns held in personal union—alongside neighboring realms and birthplace/death-place markers.',
              'When borders changed during a reign, the bottom **Reign** timeline lets you step across individual border snapshots, while the top bar steps straight to predecessors and successors. See the [Rulers, Reign Mode & Royal Lineages guide](/study/guides/rulers-and-lineages/).',
            ],
          },
          {
            question: 'What is the difference between Succession, Descent, and Family graphs in Lineage?',
            paragraphs: [
              '**Succession** traces throne-to-throne chains of predecessors and successors across an empire or kingdom; **Descent** maps multi-generation parent-to-child dynastic trees across branches; and **Family** explores parents, spouses, siblings, children, and cross-dynasty marriage alliances around the selected person.',
              'All three views use spring-organized interactive layouts and include a one-click **Explore reign on map** action in the detail drawer so you can jump straight from a family tree onto the Historical Atlas.',
            ],
          },
        ],
      },
      {
        id: 'reading-scripts-journeys',
        heading: 'Parallel Reading, Original Scripts & Journeys',
        items: [
          {
            question: 'Can I compare non-Latin original scripts alongside translations?',
            paragraphs: [
              'Yes. **Reading** lets you place two or more editions side by side with synchronized scrolling and book/chapter alignment—for example, Homer’s *Odyssey* in Ancient Greek script alongside Murray’s or Butler’s English translation, Old Norse sagas and Eddas beside Norwegian or English, or Latin histories paired with modern translations.',
            ],
          },
          {
            question: 'Which works and languages are available in Library?',
            paragraphs: [
              'Library catalogs more than 250 verified public-domain works and editions across dozens of languages—including **Ancient Greek**, **Old Norse**, **Icelandic**, **Norwegian** (Bokmål & Nynorsk), **Latin**, and **English**. Categories span classical epics, ancient and medieval histories, Norse sagas, chronicles, travelogues, historical novels, and optional public-domain scripture editions.',
              'Supported works ship with verified **names packs** (validated against TEI P5 and Linked Places Format schemas) that highlight people, places, events, and groups inline and link every occurrence to cross-book appearances and the atlas.',
            ],
          },
          {
            question: 'How do literary and historical journeys work on the map?',
            paragraphs: [
              'Selecting a historical campaign or literary voyage plots numbered waypoints (`1 → 2 → 3…`) over the era-accurate borders of its century—such as Alexander the Great’s campaign across Asia Minor, Egypt, Babylon, Persia, and India, or Odysseus’s voyage across the Mediterranean.',
              'By default {{study}} draws a clean simplified forward route so the sweep of the journey stays readable, with a **Full route** toggle when you want every single mention and detour. Every stop links straight back to the passages where it appears. See the [Parallel Reading & Journeys guide](/study/guides/parallel-reading-and-journeys/).',
            ],
          },
        ],
      },
      {
        id: 'offline-notes-privacy',
        heading: 'Offline Operation, Local Notes & Privacy',
        items: [
          {
            question: 'Does minnex.study work completely offline?',
            paragraphs: [
              'Yes. Once you install the atlas layers, gazetteers, and works you want from **Library**, the 12,000-year atlas, Reign Mode, Lineage graphs, parallel reading, entity links, journeys, full-text search, and local notes all run 100% offline with zero internet connection.',
            ],
          },
          {
            question: 'Where are my Markdown notes, highlights, and saved map areas stored?',
            paragraphs: [
              'All of your personal study state—plain Markdown notes, highlights, collections, study lists, reading progress, and saved offline map areas—lives locally in `~/Minnex/Study` (`%USERPROFILE%\\Minnex\\Study` on Windows) alongside open SQLite state.',
              'Downloaded books and map packs live separately in the shared Minnex pack store, and derived indexes and cached map tiles stay in your OS cache folder (capped at 2 GB LRU). Uninstalling the app never deletes `~/Minnex/Study`. See [Library Packs, Local Notes & CLI/MCP](/study/guides/library-notes-and-packs/).',
            ],
          },
          {
            question: 'Does minnex.study require an account, send telemetry, or contact external servers?',
            paragraphs: [
              'No. Like {{photos}} and {{node}}, {{study}} has zero user accounts, zero cloud backend, zero analytics, and zero crash telemetry.',
              'External connections occur strictly when you opt in: installing packs you select in Library, opening an optional external **Wikipedia**, **Wikidata**, **Pleiades**, or **Seshat** preview, or turning on optional live map layers (Mapterhorn terrain, NASA GIBS imagery, or live OpenHistoricalMap overlays). Every online preview and overlay can be switched off in **Settings**.',
            ],
          },
          {
            question: 'Does minnex.study include a CLI, local API, or MCP server?',
            paragraphs: [
              'Yes. {{study}} exposes its capabilities through a terminal CLI (`minnex-study capabilities`, `minnex-study call`), a loopback-only (`127.0.0.1`) HTTP API with per-session bearer tokens, and a local stdio MCP server (`minnex-study mcp`) so scripts and local assistants can query your installed library and notes privately.',
            ],
          },
        ],
      },
      {
        id: 'release-and-licensing',
        heading: 'Release Status, Platforms & Licensing',
        items: [
          {
            question: 'How is minnex.study released, and where can I download it?',
            paragraphs: [
              '{{study}} follows the same open-source **Beta** release process as {{photos}}: desktop installers for macOS, Windows, and Linux publish directly from GitHub Releases with `SHA256SUMS.txt` checksums and are listed on [minnex.app/download/#minnex-study](/download/#minnex-study).',
              'Every release runs completely locally with zero accounts or cloud dependencies. Explore the four [minnex.study guides](/study/guides/), review [Privacy & Local Data](/privacy/), or try [minnex.photos](/photos/) as part of the same local-first suite.',
            ],
          },
          {
            question: 'Which platforms does minnex.study support, and how is it licensed?',
            paragraphs: [
              '{{study}} is built as a local desktop application for **macOS, Windows, and Linux**.',
              'Like {{photos}} and {{node}}, {{study}} is free and open source under **AGPL-3.0-or-later**, shared `minnex.core` packages are licensed under **MIT**, and every optional text or historical dataset retains its upstream public-domain or Creative Commons license.',
            ],
          },
        ],
      },
    ],
  },
};

export function getGuidesForApp(appId) {
  return GUIDES.filter((g) => g.app === appId);
}

export function getGuideBySlug(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
