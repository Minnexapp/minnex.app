#!/usr/bin/env node
// Local owner CLI for zero-IP aggregate fleet counters (`FLEET_DB`, Cloudflare D1).
// Queries `daily_active_checks` and `daily_update_transitions` via:
//   1. `--local [sqlite-path]` or `--fixture <json|sqlite-path>` (Node 24 built-in `node:sqlite`)
//   2. Cloudflare D1 REST API when `CLOUDFLARE_API_TOKEN` + `MINNEX_FLEET_D1_ID` are set
//   3. `--wrangler [db-name]` (`wrangler d1 execute <db> --remote --json`)
// Zero external dependencies.
//
// Usage:
//   pnpm run fleet:stats
//   pnpm run fleet:stats -- --days 30 --app photos
//   pnpm run fleet:stats -- --days 7 --json
//   node scripts/fleet-stats.mjs --local /path/to/fleet.sqlite --days 7
//   node scripts/fleet-stats.mjs --fixture /path/to/fixture.json --days 30 --json

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { ALLOWED_APPS } from '../functions/updates/[[path]].js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MIGRATION_SQL_PATH = path.resolve(HERE, '..', 'migrations', '0001_fleet_updates_counters.sql');
const DEFAULT_ACCOUNT_ID = 'c3d33c789e94b884e2661029aae267a8';
const DEFAULT_D1_NAME = 'minnex_fleet_updates';
const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseFleetStatsArgs(argv) {
  const opts = {
    days: 7,
    app: null,
    json: false,
    local: null,
    fixture: null,
    wrangler: null,
    today: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (arg === '--days') {
      const raw = argv[i + 1];
      if (!raw || !/^\d+$/.test(raw)) throw new Error('--days requires an integer between 1 and 365.');
      const n = Number.parseInt(raw, 10);
      if (n < 1 || n > 365) throw new Error('--days must be between 1 and 365.');
      opts.days = n;
      i += 1;
    } else if (arg === '--app') {
      const raw = argv[i + 1];
      if (!raw || !ALLOWED_APPS.has(raw)) {
        throw new Error(`--app must be one of: ${[...ALLOWED_APPS].join(', ')}.`);
      }
      opts.app = raw;
      i += 1;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--local') {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        opts.local = path.resolve(next);
        i += 1;
      } else {
        opts.local = 'auto';
      }
    } else if (arg === '--fixture') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) throw new Error('--fixture requires a file path.');
      opts.fixture = path.resolve(next);
      i += 1;
    } else if (arg === '--wrangler') {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        opts.wrangler = next;
        i += 1;
      } else {
        opts.wrangler = DEFAULT_D1_NAME;
      }
    } else if (arg === '--today') {
      const raw = argv[i + 1];
      if (!raw || !ISO_DAY_RE.test(raw)) throw new Error('--today must be YYYY-MM-DD.');
      opts.today = raw;
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

export function computeSinceDay(days, todayIso = null) {
  const baseDate = todayIso ? new Date(`${todayIso}T00:00:00Z`) : new Date();
  if (Number.isNaN(baseDate.getTime())) {
    throw new Error(`Invalid date anchor: ${todayIso}`);
  }
  const startUtc = Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate());
  const sinceUtc = startUtc - (days - 1) * 24 * 60 * 60 * 1000;
  return new Date(sinceUtc).toISOString().slice(0, 10);
}

export function createSqliteExecutor(db) {
  return async function query(sql, params = []) {
    const stmt = db.prepare(sql);
    return stmt.all(...params);
  };
}

export function createD1RestExecutor({
  accountId,
  databaseId,
  token,
  fetchImpl = globalThis.fetch,
}) {
  if (!accountId || !databaseId || !token) {
    throw new Error('D1 REST API requires accountId, databaseId, and token.');
  }
  return async function query(sql, params = []) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/d1/database/${encodeURIComponent(databaseId)}/query`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sql, params }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Cloudflare D1 REST API ${res.status}: ${text.slice(0, 300)}`);
    }
    const payload = await res.json();
    if (payload?.success === false) {
      const errMsg = (payload.errors || []).map((e) => e.message || String(e)).join('; ') || 'unknown error';
      throw new Error(`Cloudflare D1 query error: ${errMsg}`);
    }
    const first = Array.isArray(payload?.result) ? payload.result[0] : null;
    return Array.isArray(first?.results) ? first.results : [];
  };
}

function sqlLiteral(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('Non-finite SQL parameter.');
    return String(value);
  }
  if (typeof value === 'string') {
    return `'${value.replace(/'/g, "''")}'`;
  }
  throw new Error(`Unsupported SQL parameter type: ${typeof value}`);
}

function interpolateParamsForWrangler(sql, params) {
  let idx = 0;
  return sql.replace(/\?/g, () => {
    if (idx >= params.length) throw new Error('Missing SQL parameter for wrangler execution.');
    return sqlLiteral(params[idx++]);
  });
}

export function createWranglerExecutor(databaseName, execImpl = execFileSync) {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(databaseName)) {
    throw new Error(`Invalid D1 database name: ${databaseName}`);
  }
  return async function query(sql, params = []) {
    const commandSql = interpolateParamsForWrangler(sql, params);
    const raw = execImpl('wrangler', ['d1', 'execute', databaseName, '--remote', '--json', '--command', commandSql], {
      encoding: 'utf8',
    });
    const parsed = JSON.parse(raw);
    const first = Array.isArray(parsed) ? parsed[0] : parsed;
    return Array.isArray(first?.results) ? first.results : [];
  };
}

export function loadFixtureIntoMemoryDb(fixturePath) {
  const db = new DatabaseSync(':memory:');
  const migrationSql = fs.readFileSync(MIGRATION_SQL_PATH, 'utf8');
  db.exec(migrationSql);

  const data = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const insertCheck = db.prepare(
    'INSERT INTO daily_active_checks (day, app, version, target, initial_install, count) VALUES (?, ?, ?, ?, ?, ?)',
  );
  for (const row of data.daily_active_checks || []) {
    insertCheck.run(row.day, row.app, row.version, row.target, row.initial_install, row.count);
  }

  const insertTransition = db.prepare(
    'INSERT INTO daily_update_transitions (day, app, from_version, to_version, target, count) VALUES (?, ?, ?, ?, ?, ?)',
  );
  for (const row of data.daily_update_transitions || []) {
    insertTransition.run(row.day, row.app, row.from_version, row.to_version, row.target, row.count);
  }
  return db;
}

function findAutoLocalWranglerSqlite(rootDir) {
  const base = path.join(rootDir, '.wrangler', 'state', 'v3', 'd1');
  if (!fs.existsSync(base)) return null;
  const stack = [base];
  const candidates = [];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile() && entry.name.endsWith('.sqlite')) candidates.push(full);
    }
  }
  candidates.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return candidates[0] || null;
}

export async function queryFleetStats(executor, { days = 7, app = null, today = null } = {}) {
  const sinceDay = computeSinceDay(days, today);
  const appClause = app ? ' AND app = ?' : '';
  const baseParams = app ? [sinceDay, app] : [sinceDay];

  const [dailyActiveByAppVersionTarget, initialInstalls, upgradeTransitions, dailyTotals, nodeDeploymentSplit] =
    await Promise.all([
      executor(
        `SELECT app, version, target,
                SUM(count) AS total_checks,
                ROUND(CAST(SUM(count) AS REAL) / COUNT(DISTINCT day), 1) AS avg_daily_checks,
                MAX(day) AS last_day
         FROM daily_active_checks
         WHERE day >= ?${appClause}
         GROUP BY app, version, target
         ORDER BY total_checks DESC, app ASC, version DESC, target ASC`,
        baseParams,
      ),
      executor(
        `SELECT app, version, target, SUM(count) AS initial_installs
         FROM daily_active_checks
         WHERE day >= ? AND initial_install = 1${appClause}
         GROUP BY app, version, target
         ORDER BY initial_installs DESC, app ASC, version DESC, target ASC`,
        baseParams,
      ),
      executor(
        `SELECT app, from_version, to_version, target, SUM(count) AS transitions
         FROM daily_update_transitions
         WHERE day >= ?${appClause}
         GROUP BY app, from_version, to_version, target
         ORDER BY transitions DESC, app ASC, to_version DESC, from_version DESC, target ASC`,
        baseParams,
      ),
      executor(
        `SELECT day, app,
                SUM(count) AS checks,
                SUM(CASE WHEN initial_install = 1 THEN count ELSE 0 END) AS initial_installs
         FROM daily_active_checks
         WHERE day >= ?${appClause}
         GROUP BY day, app
         ORDER BY day DESC, checks DESC, app ASC`,
        baseParams,
      ),
      !app || app === 'node'
        ? executor(
            `SELECT
               CASE
                 WHEN target LIKE '%:standalone' THEN 'standalone'
                 ELSE 'desktop-carried'
               END AS deployment_mode,
               version,
               REPLACE(target, ':standalone', '') AS base_target,
               SUM(count) AS total_checks,
               SUM(CASE WHEN initial_install = 1 THEN count ELSE 0 END) AS initial_installs
             FROM daily_active_checks
             WHERE day >= ? AND app = 'node'
             GROUP BY deployment_mode, version, base_target
             ORDER BY deployment_mode ASC, total_checks DESC, version DESC, base_target ASC`,
            [sinceDay],
          )
        : Promise.resolve([]),
    ]);

  const nodeSummary = { desktopCarriedChecks: 0, standaloneChecks: 0, desktopCarriedInitial: 0, standaloneInitial: 0 };
  for (const row of nodeDeploymentSplit) {
    const checks = Number(row.total_checks || 0);
    const initial = Number(row.initial_installs || 0);
    if (row.deployment_mode === 'standalone') {
      nodeSummary.standaloneChecks += checks;
      nodeSummary.standaloneInitial += initial;
    } else {
      nodeSummary.desktopCarriedChecks += checks;
      nodeSummary.desktopCarriedInitial += initial;
    }
  }

  return {
    windowDays: days,
    sinceDay,
    appFilter: app,
    dailyActiveByAppVersionTarget,
    initialInstalls,
    upgradeTransitions,
    nodeDeploymentSplit,
    nodeSummary,
    dailyTotals,
  };
}

function formatTable(title, rows, cols) {
  const lines = [`\n=== ${title} ===`];
  if (!rows.length) {
    lines.push('  (no records in window)');
    return lines.join('\n');
  }
  const header = cols.map(([, label, width]) => label.padEnd(width)).join('  ');
  lines.push(`  ${header}`);
  lines.push(`  ${cols.map(([, , width]) => '-'.repeat(width)).join('  ')}`);
  for (const row of rows) {
    lines.push(`  ${cols.map(([key, , width]) => String(row[key] ?? '').padEnd(width)).join('  ')}`);
  }
  return lines.join('\n');
}

export function formatFleetStatsReport(report) {
  const scope = report.appFilter ? `app=${report.appFilter}` : 'all apps';
  const sections = [
    `Minnex Fleet Aggregate Update Counters (last ${report.windowDays}d, since ${report.sinceDay} UTC, ${scope})`,
    'Zero IPs, zero cookies, zero device identifiers.',
  ];

  sections.push(
    formatTable('Daily Active Checks by App / Version / Target', report.dailyActiveByAppVersionTarget, [
      ['app', 'APP', 14],
      ['version', 'VERSION', 14],
      ['target', 'TARGET', 24],
      ['total_checks', 'CHECKS', 8],
      ['avg_daily_checks', 'AVG/DAY', 8],
      ['last_day', 'LAST DAY', 10],
    ]),
  );

  sections.push(
    formatTable('New Initial Installs (initial_install = 1)', report.initialInstalls, [
      ['app', 'APP', 14],
      ['version', 'VERSION', 14],
      ['target', 'TARGET', 24],
      ['initial_installs', 'NEW', 8],
    ]),
  );

  sections.push(
    formatTable('Upgrade Transitions (from -> to)', report.upgradeTransitions, [
      ['app', 'APP', 14],
      ['from_version', 'FROM', 14],
      ['to_version', 'TO', 14],
      ['target', 'TARGET', 24],
      ['transitions', 'COUNT', 8],
    ]),
  );

  if (!report.appFilter || report.appFilter === 'node') {
    sections.push(
      formatTable(
        `Minnex.Node Deployment Split (desktop-carried: ${report.nodeSummary.desktopCarriedChecks}, standalone: ${report.nodeSummary.standaloneChecks})`,
        report.nodeDeploymentSplit,
        [
          ['deployment_mode', 'MODE', 16],
          ['version', 'VERSION', 14],
          ['base_target', 'TARGET', 14],
          ['total_checks', 'CHECKS', 8],
          ['initial_installs', 'NEW', 6],
        ],
      ),
    );
  }

  sections.push(
    formatTable('Daily Totals (UTC)', report.dailyTotals, [
      ['day', 'DAY', 12],
      ['app', 'APP', 14],
      ['checks', 'CHECKS', 8],
      ['initial_installs', 'NEW', 6],
    ]),
  );

  return `${sections.join('\n')}\n`;
}

async function main() {
  const opts = parseFleetStatsArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      'Usage: node scripts/fleet-stats.mjs [--days 7|30|90] [--app <id>] [--json] [--local [sqlite-path]] [--fixture <json-path>] [--wrangler [db-name]] [--today YYYY-MM-DD]',
    );
    return;
  }

  let dbToClose = null;
  let executor = null;

  try {
    if (opts.fixture) {
      if (opts.fixture.endsWith('.sqlite') || opts.fixture.endsWith('.db')) {
        dbToClose = new DatabaseSync(opts.fixture, { readOnly: true });
      } else {
        dbToClose = loadFixtureIntoMemoryDb(opts.fixture);
      }
      executor = createSqliteExecutor(dbToClose);
    } else if (opts.local) {
      const sqlitePath =
        opts.local === 'auto' ? findAutoLocalWranglerSqlite(path.resolve(HERE, '..')) : opts.local;
      if (!sqlitePath || !fs.existsSync(sqlitePath)) {
        throw new Error(
          'Local SQLite database not found. Pass --local /path/to/fleet.sqlite or --fixture /path/to/fixture.json.',
        );
      }
      dbToClose = new DatabaseSync(sqlitePath, { readOnly: true });
      executor = createSqliteExecutor(dbToClose);
    } else if (opts.wrangler) {
      executor = createWranglerExecutor(opts.wrangler);
    } else {
      const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID;
      const databaseId = process.env.MINNEX_FLEET_D1_ID || '';
      const token = process.env.CLOUDFLARE_API_TOKEN || '';
      if (!token || !databaseId) {
        const msg = {
          configured: false,
          message:
            'Set CLOUDFLARE_API_TOKEN and MINNEX_FLEET_D1_ID (plus optional CLOUDFLARE_ACCOUNT_ID) to query live Cloudflare D1 fleet stats, or pass --local <sqlite> / --fixture <json> / --wrangler [db-name].',
          accountId,
        };
        if (opts.json) {
          console.log(JSON.stringify(msg, null, 2));
        } else {
          console.log('\n=== Cloudflare D1 Fleet Update Counters ===');
          console.log(`  ${msg.message}`);
          console.log(`  Account: ${accountId}`);
        }
        return;
      }
      executor = createD1RestExecutor({ accountId, databaseId, token });
    }

    const report = await queryFleetStats(executor, {
      days: opts.days,
      app: opts.app,
      today: opts.today,
    });
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      process.stdout.write(formatFleetStatsReport(report));
    }
  } finally {
    dbToClose?.close();
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(`[fleet-stats] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
