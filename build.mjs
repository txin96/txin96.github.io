// Keep local source HTML links usable; generate root-absolute, extensionless links for Netlify.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
const out = 'dist';
// Source artwork that must not be published.
const unpublished = new Set(['shibaura-wordmark-original.png']);
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const name of ['assets', 'styles.css', 'site.js', 'favicon.ico', 'robots.txt', 'sitemap.xml', '_redirects']) {
  cpSync(name, join(out, name), { recursive: true, filter: src => !unpublished.has(basename(src)) });
}

// Resolve a relative URL against the page's directory so it works from any URL variant
// (/company, /company/, /en, /en/) and from 404 pages served at arbitrary paths.
// Anchors also drop .html and index; form success actions also drop .html; assets keep their file names.
function toRootPath(value, dir, clean) {
  if (value === '' || /^(?:[a-z][a-z0-9+.-]*:|[/#?])/i.test(value)) return value;
  const url = new URL(value, `https://site.invalid/${dir ? `${dir}/` : ''}`);
  let path = url.pathname;
  if (clean) path = path.replace(/\.html$/i, '').replace(/(^|\/)index$/i, '$1');
  return path + url.search + url.hash;
}

for (const dir of ['', 'en', 'zh']) {
  const dest = join(out, dir);
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(dir || '.').filter(n => n.endsWith('.html'))) {
    const html = readFileSync(join(dir, name), 'utf8');
    // Only URL attributes are changed; metadata with absolute URLs, inline CSS and scripts stay intact.
    const updated = html.replace(/<(a|link|script|img|form)\b[^>]*>/gi, (tag, tagName) =>
      tag.replace(/(\s(?:href|src|action)=)(["'])([^"']*)\2/gi,
        (match, attr, quote, value) => attr + quote + toRootPath(value, dir, ['a', 'form'].includes(tagName.toLowerCase())) + quote));
    writeFileSync(join(dest, name), updated);
  }
}

// Netlify automatically serves this reserved filename for unmatched root paths.
// The editable source is error.html; generate the fallback only at build time.
cpSync(join(out, "error.html"), join(out, "404.html"));
