// Gene - Nov, 29, 2026: Post-build static HTML SEO prerenderer emitting route-specific meta, Schema.org JSON-LD, and semantic markup for HarmonyITC
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  getRouteSeoMeta,
  buildRouteJsonLd,
  buildPrerenderAppHtml,
  escapeHtml,
  escapeHtmlAttr,
  serializeJsonLd
} from '../src/utils/seoMeta.js';
// Gene - Dec, 26, 2026: import PROJECTS_DATA so every /projects/:slug page gets static prerendered SEO HTML
import { PROJECTS_DATA } from '../src/data/siteContent.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');

/*
const TARGETS = [
  { routeName: 'home', routePath: '/', outFile: 'index.html' },
  { routeName: 'about', routePath: '/about', outFile: 'about.html' },
  { routeName: 'projects', routePath: '/projects', outFile: 'projects.html' },
  { routeName: 'contact', routePath: '/contact', outFile: 'contact.html' },
  { routeName: 'not-found', routePath: '/404', outFile: '404.html' }
];
*/
const PROJECT_TARGETS = PROJECTS_DATA.projects.map((p) => ({
  routeName: 'project-detail',
  routePath: `/projects/${p.id}`,
  slug: p.id,
  outFile: `projects/${p.id}.html`
}));

const TARGETS = [
  { routeName: 'home', routePath: '/', outFile: 'index.html' },
  { routeName: 'about', routePath: '/about', outFile: 'about.html' },
  { routeName: 'projects', routePath: '/projects', outFile: 'projects.html' },
  ...PROJECT_TARGETS,
  { routeName: 'contact', routePath: '/contact', outFile: 'contact.html' },
  { routeName: 'not-found', routePath: '/404', outFile: '404.html' }
];

function replaceTitle(html, title) {
  return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
}

function replaceMetaByName(html, name, content) {
  const regex = new RegExp(`<meta\\s+name="${name}"\\s+content="[^"]*"\\s*/?>`, 'i');
  const tag = `<meta name="${name}" content="${escapeHtmlAttr(content)}">`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function replaceMetaByProperty(html, property, content) {
  const escapedProp = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`<meta\\s+property="${escapedProp}"\\s+content="[^"]*"\\s*/?>`, 'i');
  const tag = `<meta property="${property}" content="${escapeHtmlAttr(content)}">`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function syncCanonical(html, canonicalUrl) {
  const regex = /\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i;
  if (!canonicalUrl) {
    return html.replace(regex, '');
  }
  const tag = `\n  <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}">`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `${tag}\n</head>`);
}

function syncJsonLd(html, jsonLd) {
  const regex = /\s*<script\s+id="harmony-seo-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (!jsonLd) {
    return html.replace(regex, '');
  }
  const block = `\n  <script id="harmony-seo-jsonld" type="application/ld+json">\n${serializeJsonLd(jsonLd)}\n  </script>`;
  if (regex.test(html)) {
    return html.replace(regex, block);
  }
  return html.replace('</head>', `${block}\n</head>`);
}

function injectAppContent(html, innerHtml) {
  const appMountRegex = /(<div id="app">)[\s\S]*?(<\/div>\s*<\/body>)/i;
  assert.ok(appMountRegex.test(html), 'Expected <div id="app">...</div> before </body> in dist/index.html');
  return html.replace(appMountRegex, `$1\n${innerHtml}\n$2`);
}

// Strip source HTML comments from production dist/*.html so crawlers and replacements only see active head tags
const rawTemplateHtml = fs.readFileSync(INDEX_PATH, 'utf8');
const templateHtml = rawTemplateHtml.replace(/<!--[\s\S]*?-->\s*/g, '');

for (const target of TARGETS) {
  const opts = target.slug ? { slug: target.slug } : {};
  const meta = getRouteSeoMeta(target.routeName, target.routePath, opts);
  const jsonLd = buildRouteJsonLd(target.routeName, target.routePath, opts);
  const appHtml = buildPrerenderAppHtml(target.routeName, opts);

  let out = templateHtml;
  out = replaceTitle(out, meta.title);
  out = replaceMetaByName(out, 'description', meta.description);
  out = replaceMetaByName(out, 'robots', meta.robots);
  out = replaceMetaByProperty(out, 'og:type', meta.ogType);
  out = replaceMetaByProperty(out, 'og:title', meta.title);
  out = replaceMetaByProperty(out, 'og:description', meta.description);
  out = replaceMetaByProperty(out, 'og:url', meta.canonicalUrl || 'https://harmonyitc.dev/');
  out = replaceMetaByName(out, 'twitter:title', meta.title);
  out = replaceMetaByName(out, 'twitter:description', meta.description);
  out = syncCanonical(out, meta.canonicalUrl);
  out = syncJsonLd(out, jsonLd);
  out = injectAppContent(out, appHtml);

  const outPath = path.join(DIST_DIR, target.outFile);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, out, 'utf8');

  // Verify emitted HTML invariants
  assert.ok(out.includes('<h1'), `${target.outFile} missing semantic <h1>`);
  if (meta.indexable) {
    assert.ok(out.includes(`rel="canonical" href="${meta.canonicalUrl}"`), `${target.outFile} missing canonical link`);
    const ldMatch = out.match(/<script id="harmony-seo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(ldMatch, `${target.outFile} missing JSON-LD script`);
    const parsed = JSON.parse(ldMatch[1]);
    assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 2, `${target.outFile} JSON-LD graph incomplete`);
  } else {
    assert.ok(!out.includes('rel="canonical"'), `${target.outFile} must omit canonical link`);
    assert.ok(out.includes('content="noindex, follow"'), `${target.outFile} must set noindex, follow`);
  }
}

console.log(`Prerendered static SEO HTML for ${TARGETS.length} targets in ${DIST_DIR}`);
