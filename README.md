# minnex.app

Static website source for [minnex.app](https://minnex.app) by [ZarK](https://github.com/ZarK).

This repository uses zero external runtime dependencies. Node.js 22+ builds all static pages directly into `dist/` from `data/releases.json`, `data/formats.json`, `schemas/`, and `public/`.

## Quick start

```bash
# Build all pages into dist/
npm run build
# or: node build.mjs

# Preview dist/ locally (default port 4323)
npm run preview
# or: PORT=4323 node preview-server.mjs

# Run offline release-sync unit tests
npm test
# or: node scripts/test-sync-github-release.mjs
```

## Updating supported media formats

`data/formats.json` is committed in this repository so `node build.mjs` runs completely standalone in CI without checking out `ZarK/minnex.photos`.

When `MediaFormatCatalog.cs` changes in `ZarK/minnex.photos`, refresh `data/formats.json`:

```bash
node scripts/sync-formats.mjs --catalog /path/to/minnex.photos/sidecar/Minnex.Photos.Pipeline/MediaFormatCatalog.cs
# Or sync and rebuild in one step:
node build.mjs --sync-formats /path/to/minnex.photos/sidecar/Minnex.Photos.Pipeline/MediaFormatCatalog.cs
```

## Syncing GitHub Releases

`data/releases.json` drives version badges, installer download URLs, file sizes, and SignPath Foundation status across the site:

```bash
# Latest release (or newest beta prerelease)
node scripts/sync-github-release.mjs --repo ZarK/minnex.photos

# Specific tag (use GITHUB_TOKEN for higher API rate limits)
GITHUB_TOKEN=ghp_... node scripts/sync-github-release.mjs --repo ZarK/minnex.photos --tag v0.9.0

# Preview parsed output without writing data/releases.json
node scripts/sync-github-release.mjs --repo ZarK/minnex.photos --dry-run
```

## Automated deployment (`.github/workflows/deploy-on-release.yml`)

`.github/workflows/deploy-on-release.yml` runs on pushes to `main`, manual `workflow_dispatch`, and `repository_dispatch` events of type `photos-release-published`. It syncs `data/releases.json`, runs `scripts/test-sync-github-release.mjs`, builds `dist/`, verifies SignPath compliance strings, and deploys to GitHub Pages (with an optional Cloudflare Pages snippet included).

The workflow and scripts work identically whether this repository is hosted at `ZarK/minnex.app` or `Minnexapp/minnex.app`. To trigger website updates automatically when a release publishes in `ZarK/minnex.photos`, add a fine-grained `WEBSITE_DISPATCH_TOKEN` secret (with `contents: write` on this website repository) and dispatch `photos-release-published`:

```yaml
      - name: Trigger website download refresh
        if: github.event_name == 'release' && github.event.action == 'published'
        env:
          GH_TOKEN: ${{ secrets.WEBSITE_DISPATCH_TOKEN }}
        run: |
          gh api repos/ZarK/minnex.app/dispatches \
            -f event_type=photos-release-published \
            -f "client_payload[tag]=${{ github.event.release.tag_name }}"
```

Replace `ZarK/minnex.app` with `Minnexapp/minnex.app` if you host the site repository under the `Minnexapp` organization.

## SignPath Foundation status

When SignPath Foundation approves code signing for `ZarK/minnex.photos`, set `"approved": true` inside `data/releases.json`:

```json
"signpath": {
  "approved": true
}
```

`scripts/sync-github-release.mjs` preserves the `signpath` block across future release syncs.

## License

- Site generator, templates, styles, and scripts: MIT License. See [LICENSE](LICENSE).
- Bundled web fonts (`public/fonts/Inter-OFL.txt`, `public/fonts/Literata-OFL.txt`): SIL Open Font License 1.1.
- Published JSON Schemas (`schemas/`): MIT License (from `ZarK/minnex.core`).
- Minnex Photos application downloads linked from `/download/`: GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later).
