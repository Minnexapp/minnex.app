#!/usr/bin/env node
// Local CLI to inspect anonymous aggregate stats for minnex.app:
// - Cloudflare Workers Analytics Engine (pages, navigation transitions, referrers, downloads)
// - GitHub Releases cumulative download counts (via `gh api`)
//
// Usage:
//   npm run stats
//   node scripts/stats.mjs --days 7
//   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... node scripts/stats.mjs --days 30
import { execFileSync } from 'node:child_process';

const DEFAULT_ACCOUNT_ID = 'c3d33c789e94b884e2661029aae267a8';
const DATASET = 'minnex_app_events';

function parseDays(argv) {
  const idx = argv.indexOf('--days');
  if (idx !== -1 && argv[idx + 1]) {
    const n = Number.parseInt(argv[idx + 1], 10);
    if (Number.isFinite(n) && n >= 1 && n <= 90) return n;
  }
  return 7;
}

async function querySql(accountId, token, sql) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/analytics_engine/sql`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body: `${sql.trim()} FORMAT JSON`,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Cloudflare SQL API ${res.status}: ${text.slice(0, 300)}`);
  }
  const parsed = await res.json();
  return parsed.data || [];
}

function printTable(title, rows, cols) {
  console.log(`\n=== ${title} ===`);
  if (!rows.length) {
    console.log('  (no events yet)');
    return;
  }
  for (const row of rows) {
    console.log('  ' + cols.map(([k, w]) => String(row[k] ?? '').padEnd(w)).join('  '));
  }
}

async function showCloudflareStats(days) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN || '';
  if (!token) {
    console.log('\n=== Cloudflare Edge Analytics ===');
    console.log('  Set CLOUDFLARE_API_TOKEN (Account Analytics: Read) to query live edge stats.');
    console.log(`  Dataset: ${DATASET} · Account: ${accountId}`);
    return;
  }

  const windowFilter = `timestamp >= NOW() - INTERVAL '${days}' DAY`;
  const humanFilter = `${windowFilter} AND blob5 != 'bot'`;

  const [pages, nav, referrers, downloads, devices] = await Promise.all([
    querySql(
      accountId,
      token,
      `SELECT blob2 AS path, SUM(_sample_interval * double1) AS views
       FROM ${DATASET}
       WHERE ${humanFilter} AND blob1 = 'page'
       GROUP BY path ORDER BY views DESC LIMIT 20`,
    ),
    querySql(
      accountId,
      token,
      `SELECT blob3 AS from_path, blob2 AS to_path, SUM(_sample_interval * double1) AS hops
       FROM ${DATASET}
       WHERE ${humanFilter} AND blob1 IN ('page', 'download') AND blob3 != ''
       GROUP BY from_path, to_path ORDER BY hops DESC LIMIT 20`,
    ),
    querySql(
      accountId,
      token,
      `SELECT blob4 AS referrer, SUM(_sample_interval * double1) AS visits
       FROM ${DATASET}
       WHERE ${humanFilter} AND blob4 != ''
       GROUP BY referrer ORDER BY visits DESC LIMIT 15`,
    ),
    querySql(
      accountId,
      token,
      `SELECT blob6 AS app, blob2 AS file, blob3 AS from_path, SUM(_sample_interval * double1) AS count
       FROM ${DATASET}
       WHERE ${humanFilter} AND blob1 = 'download'
       GROUP BY app, file, from_path ORDER BY count DESC LIMIT 25`,
    ),
    querySql(
      accountId,
      token,
      `SELECT blob5 AS device, blob1 AS event, SUM(_sample_interval * double1) AS hits
       FROM ${DATASET}
       WHERE ${windowFilter}
       GROUP BY device, event ORDER BY hits DESC`,
    ),
  ]);

  printTable(`Top Pages (last ${days}d, non-bot)`, pages, [['views', 8], ['path', 44]]);
  printTable(`Navigation Flow: From -> To (last ${days}d, non-bot)`, nav, [['hops', 8], ['from_path', 26], ['to_path', 34]]);
  printTable(`External Referrers (last ${days}d, non-bot)`, referrers, [['visits', 8], ['referrer', 40]]);
  printTable(`Downloads via minnex.app/dl (last ${days}d, non-bot)`, downloads, [['count', 6], ['app', 8], ['from_path', 14], ['file', 46]]);
  printTable(`Traffic Split by Device & Event (last ${days}d)`, devices, [['hits', 8], ['device', 10], ['event', 12]]);
}

function showGitHubDownloads() {
  console.log('\n=== GitHub Releases Cumulative Downloads ===');
  for (const repo of ['ZarK/minnex.photos', 'ZarK/minnex.node']) {
    try {
      const raw = execFileSync('gh', ['api', `repos/${repo}/releases`], { encoding: 'utf8' });
      const releases = JSON.parse(raw);
      let grandTotal = 0;
      console.log(`\n  ${repo}:`);
      for (const rel of releases.slice(0, 5)) {
        const installers = (rel.assets || []).filter((a) => /\.(dmg|exe|deb|rpm|AppImage|pkg\.tar\.zst)$/i.test(a.name));
        const total = installers.reduce((acc, a) => acc + (a.download_count || 0), 0);
        grandTotal += total;
        console.log(`    ${rel.tag_name.padEnd(8)}  ${String(total).padStart(5)} installer downloads  (${(rel.published_at || '').slice(0, 10)})`);
      }
      console.log(`    Total (recent 5 releases): ${grandTotal}`);
    } catch (err) {
      console.log(`  ${repo}: unavailable (${err.message.split('\n')[0]})`);
    }
  }
}

const days = parseDays(process.argv.slice(2));
await showCloudflareStats(days);
showGitHubDownloads();
