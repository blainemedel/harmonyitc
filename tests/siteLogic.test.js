// Gene - Nov, 24, 2026: Updated unit tests for editorial Home capabilities, streamlined founders, SwitchFiber showcase, and unselected Contact scopes
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  SITE_META,
  DISPLAY_CONFIG,
  NAV_ITEMS,
  HARMONY_MOTION_RIBBONS,
  HERO_PILLARS,
  HOME_DATA,
  ABOUT_DATA,
  PROJECTS_DATA,
  SWITCHFIBER_ECOSYSTEM,
  CONTACT_DATA
} from '../src/data/siteContent.js';
import {
  formatPrioritySummary,
  buildClipboardBrief,
  buildMailtoHref,
  buildInquiryFallbackMailto,
  filterProjectsByCategory
} from '../src/utils/briefBuilder.js';
// Gene - Nov, 29, 2026: Switched contactInquiry tests from Resend payload to Nodemailer contact options & /api/contact handler
/*
import {
  escapeHtml,
  validateInquiryPayload,
  buildResendEmailPayload,
  parseContactQuery
} from '../src/utils/contactInquiry.js';
*/
import {
  escapeHtml,
  validateInquiryPayload,
  buildContactMailOptions,
  parseContactQuery,
  generateInquiryReferenceId,
  createSlidingWindowRateLimiter
} from '../src/utils/contactInquiry.js';
import {
  POST as contactPostHandler,
  GET as contactGetHandler,
  OPTIONS as contactOptionsHandler,
  resetContactRateLimiter
} from '../api/contact.js';
// Gene - Nov, 24, 2026: Imported particleOrbGeometry helpers for HeroParticleOrb unit tests
import {
  computeOrbLayout,
  createOrbParticles,
  buildShellEdges,
  getOrbMode,
  stepOrbInertia
} from '../src/utils/particleOrbGeometry.js';
// Gene - Dec, 26, 2026: import command palette helpers for Cmd+K catalog & filter tests
import {
  buildCommandPaletteItems,
  filterPaletteItems
} from '../src/utils/commandPalette.js';
// Gene - Nov, 29, 2026: Imported seoMeta helpers for SEO metadata, Schema.org JSON-LD, and prerender HTML tests
import {
  INDEXABLE_ROBOTS,
  NOINDEX_ROBOTS,
  ROUTE_SEO_CONFIG,
  PROJECT_SEO_CONFIG,
  getRouteSeoMeta,
  buildRouteJsonLd,
  buildPrerenderAppHtml,
  escapeHtmlAttr
} from '../src/utils/seoMeta.js';

const { priorities } = CONTACT_DATA.briefBuilder;
const validPriorityIds = priorities.map((p) => p.id);

describe('HarmonyITC site configuration', () => {
  it('standardizes official domain, contact email, and minimal text flags', () => {
    assert.equal(SITE_META.domain, 'https://harmonyitc.dev');
    assert.equal(SITE_META.email, 'harmonyitco@gmail.com');
    assert.equal(DISPLAY_CONFIG.showExtendedCopy, false);
    assert.equal(DISPLAY_CONFIG.showHeaderCta, false);
    assert.equal(DISPLAY_CONFIG.showHomeMetrics, false);
  });

  it('defines editorial Home headline lines, kinetic marquee, capabilities, and featured SwitchFiber work', () => {
    assert.deepEqual(
      NAV_ITEMS.map((item) => item.to),
      ['/', '/about', '/projects', '/contact']
    );
    assert.equal(HOME_DATA.headlineLines.length, 3);
    assert.ok(HOME_DATA.marqueeWords.includes('harmony'));
    assert.equal(HOME_DATA.capabilitiesSection.items.length, 4);
    for (const cap of HOME_DATA.capabilitiesSection.items) {
      assert.ok(cap.id && cap.num && cap.title && cap.summary);
      assert.ok(Array.isArray(cap.deliverables) && cap.deliverables.length >= 2);
    }
    assert.equal(HOME_DATA.featuredWork.projectIds.length, 3);
    for (const id of HOME_DATA.featuredWork.projectIds) {
      assert.ok(PROJECTS_DATA.projects.some((p) => p.id === id));
    }

    assert.ok(Array.isArray(HARMONY_MOTION_RIBBONS.top) && HARMONY_MOTION_RIBBONS.top.length >= 4);
    assert.ok(Array.isArray(HARMONY_MOTION_RIBBONS.bottom) && HARMONY_MOTION_RIBBONS.bottom.length >= 4);
    assert.equal(HERO_PILLARS.length, 4);
  });

  it('provides streamlined founder profiles, hairline process steps, and explicit project dimensions', () => {
    assert.equal(ABOUT_DATA.team.founders.length, 3);
    for (const founder of ABOUT_DATA.team.founders) {
      assert.ok(founder.name && founder.role && founder.shortBio && founder.bio && founder.imageKey);
      assert.ok(Number.isInteger(founder.width) && founder.width > 0);
      assert.ok(Number.isInteger(founder.height) && founder.height > 0);
    }
    assert.equal(ABOUT_DATA.process.steps.length, 4);
    for (const step of ABOUT_DATA.process.steps) {
      assert.ok(step.num && step.title && step.desc);
    }

    assert.deepEqual(
      PROJECTS_DATA.filters.map((f) => f.id),
      ['all', 'web', 'admin', 'mobile']
    );
    assert.equal(PROJECTS_DATA.projects.length, 3);
    for (const project of PROJECTS_DATA.projects) {
      assert.ok(project.id && project.indexNum && project.title && project.shortDesc && project.imageKey && project.platform);
      assert.ok(validPriorityIds.includes(project.primaryPriority));
      assert.ok(Array.isArray(project.caseStudy.techStack) && project.caseStudy.techStack.length >= 2);
      assert.ok(project.caseStudy.challenge && project.caseStudy.solution && project.caseStudy.tech);
      assert.ok(Number.isInteger(project.width) && project.width > 0);
      assert.ok(Number.isInteger(project.height) && project.height > 0);
    }
    // Gene - Dec, 19, 2026: verify latest SwitchFiber live URLs, host text, and iOS screenshot size
    const byId = Object.fromEntries(PROJECTS_DATA.projects.map((p) => [p.id, p]));
    assert.equal(byId['switchfiber-admin'].liveUrl, 'https://admin.switchfiber.ph/');
    assert.equal(byId['switchfiber-admin'].caseStudy.liveHostText, 'admin.switchfiber.ph');
    assert.equal(byId['switchfiber-subscriber'].liveUrl, 'https://staging.switchfiber.ph/');
    assert.equal(byId['switchfiber-subscriber'].caseStudy.liveHostText, 'staging.switchfiber.ph');
    assert.equal(
      byId['switchfiber-mobile'].liveUrl,
      'https://apps.apple.com/ph/app/switch-fiber-tech/id6820303227'
    );
    assert.equal(byId['switchfiber-mobile'].liveActionLabel, 'App Store');
    assert.equal(byId['switchfiber-mobile'].width, 460);
    assert.equal(byId['switchfiber-mobile'].height, 1000);
  });
});

describe('briefBuilder helpers & platform filtering', () => {
  it('formats priority summaries and clipboard/mailto briefs cleanly', () => {
    assert.equal(formatPrioritySummary([], priorities), 'None selected yet (choose at least 1 area)');
    assert.equal(formatPrioritySummary(['web'], priorities), 'Web Platform');
    assert.equal(
      formatPrioritySummary(['web', 'operations', 'mobile', 'portals'], priorities),
      'All 4 Areas Selected (Full Website & System Setup)'
    );

    const brief = buildClipboardBrief(['web', 'portals'], priorities, SITE_META.email);
    assert.match(brief, /Target Email: harmonyitco@gmail\.com/);
    assert.match(brief, /1\. Web Platform/);
    assert.match(brief, /2\. Digital Portal & Billing/);

    const href = buildMailtoHref(['operations'], priorities, SITE_META.email);
    const body = new URL(href).searchParams.get('body') || '';
    assert.match(body, /1\. Operations System/);
  });

  it('builds a full fallback mailto link preserving entered Contact form fields', () => {
    const fallbackUrl = buildInquiryFallbackMailto(
      {
        name: 'Alex Rivera',
        email: 'alex@example.com',
        company: 'Northwind Fiber',
        message: 'Looking to automate technician dispatch.',
        priorities: ['operations']
      },
      priorities,
      SITE_META.email
    );
    assert.ok(fallbackUrl.startsWith('mailto:harmonyitco@gmail.com?subject='));
    const parsed = new URL(fallbackUrl);
    assert.match(parsed.searchParams.get('subject') || '', /Northwind Fiber/);
    const body = parsed.searchParams.get('body') || '';
    assert.match(body, /Name: Alex Rivera/);
    assert.match(body, /Company: Northwind Fiber/);
    assert.match(body, /1\. Operations System/);
    assert.match(body, /Looking to automate technician dispatch\./);
  });

  it('filters SwitchFiber projects accurately by platform key', () => {
    const { projects } = PROJECTS_DATA;
    assert.equal(filterProjectsByCategory(projects, 'all').length, 3);
    assert.deepEqual(
      filterProjectsByCategory(projects, 'web').map((p) => p.id),
      ['switchfiber-subscriber']
    );
    assert.deepEqual(
      filterProjectsByCategory(projects, 'admin').map((p) => p.id),
      ['switchfiber-admin']
    );
    assert.deepEqual(
      filterProjectsByCategory(projects, 'mobile').map((p) => p.id),
      ['switchfiber-mobile']
    );
    assert.equal(filterProjectsByCategory(projects, 'unknown').length, 0);
  });
});

// Gene - Nov, 29, 2026: Updated describe label and tests for Nodemailer contact options & /api/contact POST handler
// describe('contactInquiry validation, escaping, Resend payload, and query parsing', () => {
describe('contactInquiry validation, escaping, mail options, and query parsing', () => {
  it('validates clean input, detects honeypot spam, and rejects bad fields', () => {
    const good = validateInquiryPayload(
      {
        name: '  Alex Rivera ',
        email: 'alex@example.com',
        company: 'Acme Ops',
        message: 'Need a customer self-service portal with online bill pay.',
        priorities: ['web', 'portals', 'bogus-id'],
        website: ''
      },
      validPriorityIds
    );
    assert.equal(good.ok, true);
    assert.equal(good.isSpam, false);
    assert.deepEqual(good.data.priorities, ['web', 'portals']);
    assert.equal(good.data.name, 'Alex Rivera');

    const spam = validateInquiryPayload(
      {
        name: 'Bot',
        email: 'bot@example.com',
        message: 'Spam message payload.',
        website: 'https://spam.example.com'
      },
      validPriorityIds
    );
    assert.equal(spam.ok, true);
    assert.equal(spam.isSpam, true);

    const invalid = validateInquiryPayload(
      {
        name: 'A',
        email: 'not-an-email',
        company: 'x'.repeat(125),
        message: 'too short',
        priorities: []
      },
      validPriorityIds
    );
    assert.equal(invalid.ok, false);
    assert.ok(invalid.errors.name);
    assert.ok(invalid.errors.email);
    assert.ok(invalid.errors.company);
    assert.ok(invalid.errors.message);
  });

  // Gene - Nov, 29, 2026: Replaced Resend payload test with Nodemailer mail options, CRLF sanitization, and /api/contact handler tests
  /*
  it('escapes HTML safely inside Resend email payloads', () => {
    assert.equal(escapeHtml('<script>"alert"</script>'), '&lt;script&gt;&quot;alert&quot;&lt;/script&gt;');

    const payload = buildResendEmailPayload({
      data: {
        name: 'Alex <Admin>',
        email: 'alex@example.com',
        company: 'Test & Co',
        message: 'Hello <img src=x onerror=alert(1)>',
        priorities: ['operations']
      },
      priorityList: priorities,
      fromEmail: 'HarmonyITC <noreply@harmonyitc.dev>',
      toEmail: SITE_META.email
    });

    assert.equal(payload.from, 'HarmonyITC <noreply@harmonyitc.dev>');
    assert.deepEqual(payload.to, ['harmonyitco@gmail.com']);
    assert.equal(payload.reply_to, 'alex@example.com');
    assert.equal(payload.subject, 'HarmonyITC Inquiry from Test & Co');
    assert.match(payload.text, /Operations System/);
    assert.doesNotMatch(payload.html, /<script>|<img src=x/);
    assert.match(payload.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  });
  */

  it('escapes HTML safely and strips CRLF in Nodemailer contact mail options', () => {
    assert.equal(escapeHtml('<script>"alert"</script>'), '&lt;script&gt;&quot;alert&quot;&lt;/script&gt;');

    const mailOptions = buildContactMailOptions({
      data: {
        name: 'Alex <Admin>',
        email: 'alex@example.com',
        company: 'Test & Co\r\nBcc: evil@example.com',
        message: 'Hello <img src=x onerror=alert(1)>',
        priorities: ['operations']
      },
      priorityList: priorities,
      fromEmail: 'HarmonyITC Website <sender@example.com>',
      toEmail: SITE_META.email
    });

    assert.equal(mailOptions.from, 'HarmonyITC Website <sender@example.com>');
    assert.equal(mailOptions.to, 'harmonyitco@gmail.com');
    assert.equal(mailOptions.replyTo, 'alex@example.com');
    assert.equal(mailOptions.subject, 'HarmonyITC Inquiry from Test & Co Bcc: evil@example.com');
    assert.doesNotMatch(mailOptions.subject, /[\r\n]/);
    assert.match(mailOptions.text, /Operations System/);
    assert.doesNotMatch(mailOptions.html, /<script>|<img src=x/);
    assert.match(mailOptions.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  });

  it('handles missing Gmail SMTP env vars, validation errors, and honeypot in /api/contact', async () => {
    const prevGmailUser = process.env.GMAIL_USER;
    const prevGmailPass = process.env.GMAIL_APP_PASSWORD;
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;

    try {
      const unconfiguredReq = new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Alex Rivera',
          email: 'alex@example.com',
          company: 'Northwind',
          message: 'Interested in building a custom subscriber portal.',
          priorities: ['web'],
          website: ''
        })
      });
      const unconfiguredRes = await contactPostHandler(unconfiguredReq);
      assert.equal(unconfiguredRes.status, 503);
      const unconfiguredBody = await unconfiguredRes.json();
      assert.equal(unconfiguredBody.ok, false);
      assert.equal(unconfiguredBody.code, 'NOT_CONFIGURED');

      const invalidReq = new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'A',
          email: 'bad',
          message: 'short',
          website: ''
        })
      });
      const invalidRes = await contactPostHandler(invalidReq);
      assert.equal(invalidRes.status, 400);
      const invalidBody = await invalidRes.json();
      assert.equal(invalidBody.ok, false);
      assert.ok(invalidBody.fieldErrors.name);
      assert.ok(invalidBody.fieldErrors.email);
      assert.ok(invalidBody.fieldErrors.message);

      const honeypotReq = new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Bot',
          email: 'bot@example.com',
          message: 'Spam payload.',
          website: 'https://spam.example.com'
        })
      });
      const honeypotRes = await contactPostHandler(honeypotReq);
      assert.equal(honeypotRes.status, 200);
      const honeypotBody = await honeypotRes.json();
      assert.deepEqual(honeypotBody, { ok: true, delivered: true });
    } finally {
      if (prevGmailUser === undefined) delete process.env.GMAIL_USER;
      else process.env.GMAIL_USER = prevGmailUser;
      if (prevGmailPass === undefined) delete process.env.GMAIL_APP_PASSWORD;
      else process.env.GMAIL_APP_PASSWORD = prevGmailPass;
    }
  });

  it('parses ?focus= and ?project= query params and defaults scopes to unselected', () => {
    const prefilled = parseContactQuery(
      { focus: 'mobile', project: 'switchfiber-mobile' },
      validPriorityIds,
      PROJECTS_DATA.projects
    );
    assert.deepEqual(prefilled.priorities, ['mobile']);
    // Gene - Dec, 19, 2026: match renamed Switch Fiber Tech title
    /*
    assert.equal(prefilled.referencedProjectTitle, 'Switch Fiber — Field Technician Terminal');
    assert.match(prefilled.starterMessage, /Switch Fiber — Field Technician Terminal/);
    */
    assert.equal(prefilled.referencedProjectTitle, 'Switch Fiber Tech — Field Operations App');
    assert.match(prefilled.starterMessage, /Switch Fiber Tech — Field Operations App/);

    const fallback = parseContactQuery(
      { focus: 'invalid', project: 'missing-id' },
      validPriorityIds,
      PROJECTS_DATA.projects
    );
    assert.deepEqual(fallback.priorities, []);
    assert.equal(fallback.referencedProjectTitle, '');
    assert.equal(fallback.starterMessage, '');
  });
});

// Gene - Nov, 24, 2026: Added unit tests for HeroParticleOrb 3D geometry, shell edges, and responsive layout
describe('particleOrbGeometry helpers', () => {
  it('computes responsive right-side desktop, tablet, and compact background orb layouts', () => {
    const desktop = computeOrbLayout(1440, 820);
    assert.ok(desktop.cx > 1440 * 0.65);
    assert.ok(desktop.cx + desktop.radius <= 1440);
    assert.ok(desktop.cy < 820 * 0.55);
    assert.equal(desktop.intensity, 1);
    assert.equal(desktop.isCompact, false);

    const tablet = computeOrbLayout(768, 700);
    assert.equal(tablet.isCompact, false);
    assert.ok(tablet.intensity > 0.7 && tablet.intensity < 1);

    const compact = computeOrbLayout(390, 640);
    assert.equal(compact.isCompact, true);
    assert.ok(compact.intensity < 0.75);
    assert.ok(compact.radius >= 96);
  });

  it('creates deterministic multi-layer particles with unit-sphere shell coordinates', () => {
    const fullA = createOrbParticles({ compact: false });
    const fullB = createOrbParticles({ compact: false });
    const compact = createOrbParticles({ compact: true });

    assert.deepEqual(fullA, fullB);
    assert.ok(compact.particles.length < fullA.particles.length);

    const layers = new Set(fullA.particles.map((p) => p.layer));
    assert.equal(layers.has('shell'), true);
    assert.equal(layers.has('core'), true);
    assert.equal(layers.has('halo'), true);

    for (let i = 0; i < fullA.shellCount; i++) {
      const p = fullA.particles[i];
      assert.equal(p.layer, 'shell');
      assert.ok(Math.abs(Math.hypot(p.bx, p.by, p.bz) - 1) < 1e-6);
    }
  });

  it('builds non-empty deduplicated geodesic shell edges', () => {
    const { particles, shellCount } = createOrbParticles({ compact: false });
    const edges = buildShellEdges(particles, shellCount);
    assert.ok(edges.length > 0);

    const seen = new Set();
    for (const [a, b] of edges) {
      assert.ok(Number.isInteger(a) && Number.isInteger(b));
      assert.ok(a >= 0 && a < b && b < shellCount);
      const key = `${a}:${b}`;
      assert.equal(seen.has(key), false);
      seen.add(key);
    }
  });
});

// Gene - Nov, 29, 2026: Added unit tests for route SEO metadata lengths, Schema.org JSON-LD graphs, noindex 404, and prerendered HTML
describe('SEO metadata, structured data & prerender HTML', () => {
  it('defines unique SERP-length titles, descriptions, canonicals, and robots for all indexable routes', () => {
    const routes = [
      { name: 'home', path: '/', expectedCanonical: 'https://harmonyitc.dev/' },
      { name: 'about', path: '/about/', expectedCanonical: 'https://harmonyitc.dev/about' },
      { name: 'projects', path: '/projects?case=switchfiber-admin', expectedCanonical: 'https://harmonyitc.dev/projects' },
      { name: 'contact', path: '/contact#form', expectedCanonical: 'https://harmonyitc.dev/contact' }
    ];

    const seenTitles = new Set();
    const seenDescriptions = new Set();

    for (const r of routes) {
      assert.ok(ROUTE_SEO_CONFIG[r.name]);
      const meta = getRouteSeoMeta(r.name, r.path);
      assert.equal(meta.indexable, true);
      assert.equal(meta.robots, INDEXABLE_ROBOTS);
      assert.equal(meta.canonicalUrl, r.expectedCanonical);
      assert.ok(meta.title.length > 10 && meta.title.length <= 60, `${r.name} title too long (${meta.title.length})`);
      assert.ok(
        meta.description.length > 50 && meta.description.length <= 160,
        `${r.name} description too long (${meta.description.length})`
      );
      assert.equal(seenTitles.has(meta.title), false);
      assert.equal(seenDescriptions.has(meta.description), false);
      seenTitles.add(meta.title);
      seenDescriptions.add(meta.description);
    }
  });

  it('builds valid Schema.org JSON-LD graphs per route and disables indexing on 404', () => {
    const homeLd = buildRouteJsonLd('home', '/');
    assert.ok(homeLd && homeLd['@context'] === 'https://schema.org');
    assert.ok(homeLd['@graph'].some((n) => n['@type'] === 'ProfessionalService'));
    assert.ok(homeLd['@graph'].some((n) => n['@type'] === 'WebSite'));
    assert.ok(homeLd['@graph'].some((n) => n['@type'] === 'WebPage'));

    const aboutLd = buildRouteJsonLd('about', '/about');
    assert.ok(aboutLd['@graph'].some((n) => n['@type'] === 'AboutPage'));
    assert.ok(aboutLd['@graph'].some((n) => n['@type'] === 'BreadcrumbList'));
    assert.equal(aboutLd['@graph'].filter((n) => n['@type'] === 'Person').length, 3);

    const projectsLd = buildRouteJsonLd('projects', '/projects');
    assert.ok(projectsLd['@graph'].some((n) => n['@type'] === 'CollectionPage'));
    const itemList = projectsLd['@graph'].find((n) => n['@type'] === 'ItemList');
    assert.ok(itemList && itemList.itemListElement.length === 3);
    // Gene - Dec, 19, 2026: verify SoftwareApplication url on all items and downloadUrl on iOS app
    for (const entry of itemList.itemListElement) {
      assert.ok(entry.item.url, `${entry.item['@id']} missing url`);
    }
    const mobileLd = itemList.itemListElement.find((e) => e.item['@id'].endsWith('#switchfiber-mobile'));
    assert.equal(
      mobileLd?.item.downloadUrl,
      'https://apps.apple.com/ph/app/switch-fiber-tech/id6820303227'
    );

    const contactLd = buildRouteJsonLd('contact', '/contact');
    const contactPage = contactLd['@graph'].find((n) => n['@type'] === 'ContactPage');
    assert.ok(contactPage && contactPage.mainEntity['@type'] === 'ContactPoint');

    const notFoundMeta = getRouteSeoMeta('not-found', '/unknown-path');
    assert.equal(notFoundMeta.indexable, false);
    assert.equal(notFoundMeta.robots, NOINDEX_ROBOTS);
    assert.equal(notFoundMeta.canonicalUrl, null);
    assert.equal(buildRouteJsonLd('not-found', '/unknown-path'), null);
  });

  it('emits semantic prerendered HTML with <h1> and safely escapes attributes', () => {
    assert.equal(escapeHtmlAttr('A "quoted" & <tag>'), 'A &quot;quoted&quot; &amp; &lt;tag&gt;');

    for (const routeName of ['home', 'about', 'projects', 'contact', 'not-found']) {
      const html = buildPrerenderAppHtml(routeName);
      assert.ok(html.includes('<h1>') && html.includes('</h1>'), `${routeName} missing <h1>`);
      assert.ok(html.includes('<main id="main-content"'), `${routeName} missing main landmark`);
    }
  });
});

// Gene - Dec, 26, 2026: add tests for SwitchFiber ecosystem, /projects/:slug SEO, orb inertia, Cmd+K palette, and /api/contact hardening
describe('Flagship upgrades: ecosystem, case studies, palette, orb inertia & API hardening', () => {
  it('defines connected SwitchFiber ecosystem nodes, 4 lifecycle stages, and case study modules', () => {
    assert.equal(SWITCHFIBER_ECOSYSTEM.nodes.length, 3);
    assert.equal(SWITCHFIBER_ECOSYSTEM.lifecycle.length, 4);

    const projectIds = new Set(PROJECTS_DATA.projects.map((p) => p.id));
    for (const node of SWITCHFIBER_ECOSYSTEM.nodes) {
      assert.ok(projectIds.has(node.id), `Unknown ecosystem node ${node.id}`);
      assert.ok(node.step && node.label && node.stat && node.handoff);
    }
    for (const stage of SWITCHFIBER_ECOSYSTEM.lifecycle) {
      assert.ok(projectIds.has(stage.nodeId), `Unknown lifecycle nodeId ${stage.nodeId}`);
      assert.ok(stage.num && stage.title && stage.detail);
    }
    for (const project of PROJECTS_DATA.projects) {
      assert.ok(project.caseStudy.ecosystemRole);
      assert.ok(project.caseStudy.architectureNote);
      assert.ok(Array.isArray(project.caseStudy.modules) && project.caseStudy.modules.length >= 3);
    }
  });

  it('builds unique SERP metadata, 3-level breadcrumbs, and prerender HTML for all /projects/:slug routes', () => {
    const seenTitles = new Set();
    for (const project of PROJECTS_DATA.projects) {
      assert.ok(PROJECT_SEO_CONFIG[project.id], `Missing PROJECT_SEO_CONFIG for ${project.id}`);
      const meta = getRouteSeoMeta('project-detail', `/projects/${project.id}`, { slug: project.id });
      assert.equal(meta.indexable, true);
      assert.equal(meta.ogType, 'article');
      assert.equal(meta.canonicalUrl, `https://harmonyitc.dev/projects/${project.id}`);
      assert.ok(meta.title.length <= 60, `${project.id} title too long (${meta.title.length})`);
      assert.ok(meta.description.length <= 160, `${project.id} desc too long (${meta.description.length})`);
      assert.equal(seenTitles.has(meta.title), false);
      seenTitles.add(meta.title);

      const ld = buildRouteJsonLd('project-detail', `/projects/${project.id}`, { slug: project.id });
      const crumbs = ld['@graph'].find((n) => n['@type'] === 'BreadcrumbList');
      assert.equal(crumbs?.itemListElement?.length, 3);
      assert.ok(ld['@graph'].some((n) => n['@type'] === 'SoftwareApplication'));

      const html = buildPrerenderAppHtml('project-detail', { slug: project.id });
      assert.ok(html.includes('<h1>') && html.includes(escapeHtml(project.caseStudy.modules[0].title)));
    }

    const unknownMeta = getRouteSeoMeta('project-detail', '/projects/does-not-exist', {
      slug: 'does-not-exist'
    });
    assert.equal(unknownMeta.indexable, false);
    assert.equal(unknownMeta.robots, NOINDEX_ROBOTS);
    assert.equal(unknownMeta.canonicalUrl, null);
    assert.equal(buildRouteJsonLd('project-detail', '/projects/does-not-exist', { slug: 'does-not-exist' }), null);
  });

  it('builds and filters Cmd+K command palette entries across routes, projects, founders, and actions', () => {
    const liveItems = buildCommandPaletteItems({ motionPaused: false });
    const pausedItems = buildCommandPaletteItems({ motionPaused: true });
    assert.ok(liveItems.some((i) => i.title === 'Pause Ambient Motion'));
    assert.ok(pausedItems.some((i) => i.title === 'Resume Ambient Motion'));

    const iosHits = filterPaletteItems(liveItems, 'powersync ios');
    assert.equal(iosHits.length, 1);
    assert.equal(iosHits[0].to, '/projects/switchfiber-mobile');

    const geneHits = filterPaletteItems(liveItems, 'gene frontend');
    assert.equal(geneHits[0].to, '/about#gene');

    const copyHits = filterPaletteItems(liveItems, 'copy email');
    assert.equal(copyHits[0].action, 'copy-email');
  });

  it('decays 3D orb drag inertia and clamps vertical pitch cleanly', () => {
    assert.equal(getOrbMode('mobile').id, 'mobile');
    assert.equal(getOrbMode('unknown-mode').id, 'default');

    const next = stepOrbInertia({ yaw: 0.2, pitch: 1.08, vx: 2.0, vy: 5.0 }, 0.016);
    assert.ok(next.yaw > 0.2);
    assert.ok(next.pitch <= 1.1);
    assert.ok(next.vx < 2.0 && next.vx > 0);
  });

  it('validates timeline/type, bot-speed trap, ref IDs, sliding-window rate limits, and API guards', async () => {
    const timelineIds = CONTACT_DATA.briefBuilder.timelines.map((t) => t.id);
    const typeIds = CONTACT_DATA.briefBuilder.projectTypes.map((t) => t.id);

    const nowMs = 1_750_000_000_000;
    const tooFast = validateInquiryPayload(
      {
        name: 'Fast Bot',
        email: 'bot@example.com',
        message: 'Instant automated submission.',
        formStartedAt: nowMs - 300
      },
      validPriorityIds,
      { validTimelineIds: timelineIds, validProjectTypeIds: typeIds, now: nowMs }
    );
    assert.equal(tooFast.isSpam, true);

    const human = validateInquiryPayload(
      {
        name: 'Alex Rivera',
        email: 'alex@example.com',
        company: 'Acme Ops',
        message: 'Looking for a custom operations dashboard and field app.',
        priorities: ['operations', 'mobile'],
        timeline: 'quarter',
        projectType: 'new-build',
        formStartedAt: nowMs - 8000
      },
      validPriorityIds,
      { validTimelineIds: timelineIds, validProjectTypeIds: typeIds, now: nowMs }
    );
    assert.equal(human.ok, true);
    assert.equal(human.isSpam, false);
    assert.equal(human.data.timeline, 'quarter');
    assert.equal(human.data.projectType, 'new-build');

    const refId = generateInquiryReferenceId(new Date('2026-12-26T00:00:00Z'), 'AB12');
    assert.equal(refId, 'HITC-20261226-AB12');

    const mail = buildContactMailOptions({
      data: human.data,
      priorityList: priorities,
      timelineList: CONTACT_DATA.briefBuilder.timelines,
      projectTypeList: CONTACT_DATA.briefBuilder.projectTypes,
      referenceId: refId,
      fromEmail: 'HarmonyITC Website <sender@example.com>',
      toEmail: SITE_META.email
    });
    assert.match(mail.subject, /\[HITC-20261226-AB12\]/);
    assert.match(mail.text, /Project Type: New System/);
    assert.match(mail.text, /Timeline: 1–3 months/);
    assert.match(mail.html, /HITC-20261226-AB12/);

    const limiter = createSlidingWindowRateLimiter({ maxRequests: 2, windowMs: 1000 });
    assert.equal(limiter.check('1.2.3.4', 100).allowed, true);
    assert.equal(limiter.check('1.2.3.4', 200).allowed, true);
    const blocked = limiter.check('1.2.3.4', 300);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSec >= 1);
    assert.equal(limiter.check('1.2.3.4', 1500).allowed, true);

    const getRes = contactGetHandler();
    assert.equal(getRes.status, 405);
    assert.equal(getRes.headers.get('cache-control'), 'no-store');
    assert.equal(contactOptionsHandler().status, 204);

    const wrongTypeRes = await contactPostHandler(
      new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: 'hello'
      })
    );
    assert.equal(wrongTypeRes.status, 415);

    const hugeRes = await contactPostHandler(
      new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'x'.repeat(35000) })
      })
    );
    assert.equal(hugeRes.status, 413);

    // Rate limit test on /api/contact using isolated client IP
    resetContactRateLimiter();
    const prevUser = process.env.GMAIL_USER;
    const prevPass = process.env.GMAIL_APP_PASSWORD;
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;
    try {
      for (let i = 0; i < 5; i++) {
        const res = await contactPostHandler(
          new Request('https://example.com/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.55' },
            body: JSON.stringify({
              name: 'Alex Rivera',
              email: 'alex@example.com',
              message: 'Checking rate limit window behavior cleanly.'
            })
          })
        );
        assert.equal(res.status, 503);
      }
      const sixthRes = await contactPostHandler(
        new Request('https://example.com/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.55' },
          body: JSON.stringify({
            name: 'Alex Rivera',
            email: 'alex@example.com',
            message: 'Checking rate limit window behavior cleanly.'
          })
        })
      );
      assert.equal(sixthRes.status, 429);
      assert.ok(Number(sixthRes.headers.get('retry-after')) >= 1);
    } finally {
      resetContactRateLimiter();
      if (prevUser === undefined) delete process.env.GMAIL_USER;
      else process.env.GMAIL_USER = prevUser;
      if (prevPass === undefined) delete process.env.GMAIL_APP_PASSWORD;
      else process.env.GMAIL_APP_PASSWORD = prevPass;
    }
  });
});

// Gene - Nov, 24, 2026: Previous pre-editorial unit test suite preserved below
/*
describe('HarmonyITC legacy configuration', () => {
  it('verified problem/promo/operations/income pillars', () => {});
});
*/
