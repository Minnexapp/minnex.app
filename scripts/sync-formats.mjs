#!/usr/bin/env node
// Sync supported media formats from Minnex.Photos.Pipeline/MediaFormatCatalog.cs into data/formats.json.
// Zero external dependencies (Node 22+).
//
// Usage:
//   node scripts/sync-formats.mjs --catalog /path/to/MediaFormatCatalog.cs [--out data/formats.json]
//   node scripts/sync-formats.mjs --catalog /path/to/MediaFormatCatalog.cs --check

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUT = path.resolve(HERE, '..', 'data', 'formats.json');

const GROUP_META = [
  {
    id: 'raster',
    families: ['images_raster', 'images_webp'],
    extraExtensions: [],
    title: 'Raster photos',
    summary: 'Standard, modern HDR, mobile, archival, and legacy raster image formats.',
  },
  {
    id: 'raw',
    families: ['images_raw'],
    extraExtensions: [],
    title: 'Camera RAW (1,200+ camera models)',
    summary:
      'Native RAW files across Canon, Nikon, Sony, Fujifilm, Olympus, Panasonic, Leica, Pentax, Hasselblad, Phase One, Samsung, and DNG.',
    note: 'Sony Pixel Shift (.arq) and GoPro VC-5 (.gpr) are indexed with metadata and embedded preview where available.',
  },
  {
    id: 'video',
    families: ['videos'],
    extraExtensions: [],
    title: 'Video & 360 containers',
    summary:
      'Phone clips, Live Photo motion videos, camcorder transport streams, broadcast containers, and 360 camera files.',
  },
  {
    id: 'animated',
    families: ['images_animated'],
    extraExtensions: [],
    title: 'Animated images',
    summary: 'Frame animations and animated cursors (animated WebP is also supported under raster photos).',
  },
  {
    id: 'editor',
    families: ['images_editor_authoring'],
    extraExtensions: [],
    title: 'Editor & authoring files',
    summary: 'Layered working files from Photoshop, Affinity Photo, Krita, GIMP, PaintShop Pro, and Corel.',
  },
  {
    id: 'vector',
    families: ['images_vector_metafile'],
    extraExtensions: [],
    title: 'Vector & metafiles',
    summary: 'Scalable graphics, PostScript documents, and legacy Windows metafiles.',
  },
  {
    id: 'sidecars',
    families: ['companion_sidecars'],
    extraExtensions: ['.gpx'],
    title: 'Metadata sidecars & tracks',
    summary: 'Companion sidecars paired automatically with media files, plus GPX workout and route tracks.',
  },
];

export function parseMediaFormatCatalog(csSource) {
  const familyExtensions = new Map();
  const entryRe =
    /Entry\(\s*"([^"]+)"\s*,\s*"[^"]+"\s*,\s*MediaFormatKind\.[A-Za-z]+\s*,\s*new\[\]\s*\{([\s\S]*?)\}/g;
  let match;
  while ((match = entryRe.exec(csSource)) !== null) {
    const family = match[1];
    const body = match[2];
    const exts = [];
    const extRe = /"(\.[a-z0-9]+)"/gi;
    let extMatch;
    while ((extMatch = extRe.exec(body)) !== null) {
      exts.push(extMatch[1].toLowerCase());
    }
    familyExtensions.set(family, exts);
  }

  if (familyExtensions.size === 0) {
    throw new Error('No Entry(...) format families found in MediaFormatCatalog.cs');
  }

  const groups = GROUP_META.map((meta) => {
    const set = new Set(meta.extraExtensions);
    for (const fam of meta.families) {
      const list = familyExtensions.get(fam);
      if (!list) {
        throw new Error(`Expected format family "${fam}" not found in MediaFormatCatalog.cs`);
      }
      for (const ext of list) set.add(ext);
    }
    const extensions = [...set].sort((a, b) => a.localeCompare(b));
    return {
      id: meta.id,
      title: meta.title,
      summary: meta.summary,
      ...(meta.note ? { note: meta.note } : {}),
      extensions,
    };
  });

  const totalCount = groups.reduce((acc, g) => acc + g.extensions.length, 0);
  return {
    source: 'ZarK/minnex.photos sidecar/Minnex.Photos.Pipeline/MediaFormatCatalog.cs',
    totalCount,
    groups,
  };
}

function parseArgs(argv) {
  const opts = { catalog: '', out: DEFAULT_OUT, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--catalog' && argv[i + 1]) opts.catalog = path.resolve(argv[++i]);
    else if (arg === '--out' && argv[i + 1]) opts.out = path.resolve(argv[++i]);
    else if (arg === '--check') opts.check = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/sync-formats.mjs --catalog <path/to/MediaFormatCatalog.cs> [--out data/formats.json] [--check]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.catalog) {
    throw new Error('Missing required --catalog <path/to/MediaFormatCatalog.cs>');
  }
  const csSource = fs.readFileSync(opts.catalog, 'utf8');
  const data = parseMediaFormatCatalog(csSource);
  const serialized = `${JSON.stringify(data, null, 2)}\n`;

  if (opts.check) {
    const current = fs.existsSync(opts.out) ? fs.readFileSync(opts.out, 'utf8') : '';
    if (current !== serialized) {
      throw new Error(`${opts.out} is out of date with ${opts.catalog}. Run sync-formats.mjs to update.`);
    }
    console.log(`OK: ${opts.out} matches ${opts.catalog} (${data.totalCount} extensions).`);
    return;
  }

  fs.mkdirSync(path.dirname(opts.out), { recursive: true });
  fs.writeFileSync(opts.out, serialized, 'utf8');
  console.log(`Synced ${data.totalCount} extensions across ${data.groups.length} groups -> ${opts.out}`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  try {
    main();
  } catch (err) {
    console.error(`[sync-formats] ${err.message}`);
    process.exit(1);
  }
}
