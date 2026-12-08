// Fails the build when a built page contains an inline <script> whose sha256 is not
// listed in the Content-Security-Policy in vercel.json (the browser would block it in production).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const allowed = new Set([...readFileSync('vercel.json', 'utf8').matchAll(/sha256-([A-Za-z0-9+/=]+)/g)].map((m) => m[1]));
const missing = new Map();

const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== '_astro' && entry.name !== 'assets') walk(path); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const html = readFileSync(path, 'utf8');
    for (const [, attrs, body] of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/type="application\/(ld\+)?json"/.test(attrs)) continue;
      const hash = createHash('sha256').update(body).digest('base64');
      if (!allowed.has(hash)) missing.set(`${path}|${hash}`, { path, hash, preview: body.trim().slice(0, 70).replace(/\s+/g, ' ') });
    }
  }
};
walk('dist');

if (missing.size) {
  console.error('\nCSP check failed: inline scripts not allowed by the Content-Security-Policy in vercel.json:');
  for (const { path, hash, preview } of missing.values()) console.error(`  ${path}\n    sha256-${hash}\n    ${preview}`);
  console.error('\nMove the script to a file in assets/ (<script src="/assets/…">) or add its hash to vercel.json.\n');
  process.exit(1);
}
console.log('CSP check passed: every inline script is allowed by the CSP.');
