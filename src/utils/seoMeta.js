// Gene - Nov, 29, 2026: Shared route SEO metadata, Schema.org JSON-LD graph builders, and static prerender HTML generator
import {
  SITE_META,
  NAV_ITEMS,
  HOME_DATA,
  ABOUT_DATA,
  PROJECTS_DATA,
  CONTACT_DATA
} from '../data/siteContent.js';

export const INDEXABLE_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const NOINDEX_ROBOTS = 'noindex, follow';

export const OG_IMAGE_ALT =
  'Harmony IT Consultancy (Harmony ITC) — Practical Web & Business Systems';

export const ROUTE_SEO_CONFIG = {
  home: {
    path: '/',
    title: 'Harmony IT Consultancy (ITC) — Custom Web & Ops Systems',
    description:
      'Harmony IT Consultancy (Harmony ITC) builds custom websites, operations dashboards, digital billing portals, and mobile field apps engineered by our founders.',
    robots: INDEXABLE_ROBOTS,
    indexable: true,
    ogType: 'website'
  },
  about: {
    path: '/about',
    title: 'About Paulo, Gene & Bry | Harmony IT Consultancy (ITC)',
    description:
      'Meet Paulo Antazo, Gene Medel, and Bry Medel at Harmony IT Consultancy. Work directly with our founding engineers and UX lead from architecture to launch.',
    robots: INDEXABLE_ROBOTS,
    indexable: true,
    ogType: 'website'
  },
  projects: {
    path: '/projects',
    title: 'Projects & SwitchFiber Case Studies | Harmony ITC',
    // Gene - Nov, 29, 2026: Tightened projects description so even HTML-escaped length stays <= 160 chars
    /*
    description:
      'Explore live SwitchFiber web platforms by Harmony IT Consultancy: Admin Network Management, Rizal Subscriber & Billing Portal, and Field Technician Mobile App.',
    */
    // Gene - Dec, 19, 2026: mention Switch Fiber Tech iOS release in projects meta description
    /*
    description:
      'Explore live SwitchFiber platforms by Harmony IT Consultancy: Admin Network Console, Rizal Subscriber & Billing Portal, and Field Technician App.',
    */
    description:
      'Explore live SwitchFiber platforms by Harmony IT Consultancy: Admin Console, Rizal Subscriber Portal, and Switch Fiber Tech iOS App.',
    robots: INDEXABLE_ROBOTS,
    indexable: true,
    ogType: 'website'
  },
  contact: {
    path: '/contact',
    title: 'Contact & Start a Project | Harmony IT Consultancy',
    description:
      'Start a custom web platform, operations system, or mobile app with Harmony IT Consultancy. Send a project brief directly to Paulo, Gene, and Bry.',
    robots: INDEXABLE_ROBOTS,
    indexable: true,
    ogType: 'website'
  },
  'not-found': {
    path: '/404',
    title: 'Page Not Found (404) | Harmony IT Consultancy',
    description:
      'The requested page could not be found on Harmony IT Consultancy (harmonyitc.dev).',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website'
  }
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeHtmlAttr(str) {
  return escapeHtml(str);
}

export function serializeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\/script/gi, '<\\/script');
}

function normalizeCanonicalPath(routeName, routePath) {
  const fallback = ROUTE_SEO_CONFIG[routeName]?.path || '/';
  const raw = typeof routePath === 'string' && routePath.trim() ? routePath.trim() : fallback;
  const withoutHashOrQuery = raw.split('#')[0].split('?')[0] || '/';
  if (withoutHashOrQuery === '/' || withoutHashOrQuery === '/index.html') return '/';
  return withoutHashOrQuery.replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
}

// Gene - Dec, 26, 2026: add per-project SERP metadata map for dedicated /projects/:slug routes
export const PROJECT_SEO_CONFIG = {
  'switchfiber-admin': {
    title: 'SwitchFiber Admin Case Study | Harmony ITC',
    description:
      'SwitchFiber Admin console by Harmony ITC: 23,144+ fiber ports GIS, 18-role RBAC, billing, work clocks, live GPS, and van stock.'
  },
  'switchfiber-subscriber': {
    title: 'SwitchFiber Subscriber Portal Case Study | Harmony ITC',
    description:
      'SwitchFiber public web and subscriber portal by Harmony ITC: Rizal GIS coverage checker, 7 plans up to 1 Gbps, 5-step signup, and digital pay.'
  },
  'switchfiber-mobile': {
    title: 'Switch Fiber Tech iOS App Case Study | Harmony ITC',
    description:
      'Switch Fiber Tech Flutter field app by Harmony ITC: live on iOS App Store (v1.0.4) with PowerSync offline SQLite, dBm checks, and GIS maps.'
  }
};

export function findProjectBySlug(slug) {
  if (!slug || typeof slug !== 'string') return null;
  const clean = slug.trim();
  return PROJECTS_DATA.projects.find((p) => p.id === clean) || null;
}

/*
export function getRouteSeoMeta(routeName = 'home', routePath) {
  const key = ROUTE_SEO_CONFIG[routeName] ? routeName : 'not-found';
  const entry = ROUTE_SEO_CONFIG[key];
  const canonicalPath = entry.indexable ? normalizeCanonicalPath(key, routePath) : null;

  return {
    routeName: key,
    title: entry.title,
    description: entry.description,
    robots: entry.robots,
    indexable: entry.indexable,
    canonicalUrl: canonicalPath ? `${SITE_META.domain}${canonicalPath}` : null,
    ogImage: SITE_META.ogImage,
    ogImageAlt: OG_IMAGE_ALT,
    ogType: entry.ogType
  };
}
*/
export function getRouteSeoMeta(routeName = 'home', routePath, options = {}) {
  if (routeName === 'project-detail') {
    const inferredSlug =
      options.slug ||
      (typeof routePath === 'string' && routePath.startsWith('/projects/')
        ? routePath.replace(/^\/projects\//, '').split(/[/?#]/)[0]
        : '');
    const project = findProjectBySlug(inferredSlug);
    if (!project) {
      return getRouteSeoMeta('not-found', routePath);
    }
    const custom = PROJECT_SEO_CONFIG[project.id];
    const title = custom?.title || `${project.title} | Harmony ITC`;
    const description = custom?.description || project.shortDesc;
    const canonicalUrl = `${SITE_META.domain}/projects/${project.id}`;
    return {
      routeName: 'project-detail',
      slug: project.id,
      title,
      description,
      robots: INDEXABLE_ROBOTS,
      indexable: true,
      canonicalUrl,
      ogImage: SITE_META.ogImage,
      ogImageAlt: project.alt || OG_IMAGE_ALT,
      ogType: 'article'
    };
  }

  const key = ROUTE_SEO_CONFIG[routeName] ? routeName : 'not-found';
  const entry = ROUTE_SEO_CONFIG[key];
  const canonicalPath = entry.indexable ? normalizeCanonicalPath(key, routePath) : null;

  return {
    routeName: key,
    title: entry.title,
    description: entry.description,
    robots: entry.robots,
    indexable: entry.indexable,
    canonicalUrl: canonicalPath ? `${SITE_META.domain}${canonicalPath}` : null,
    ogImage: SITE_META.ogImage,
    ogImageAlt: OG_IMAGE_ALT,
    ogType: entry.ogType
  };
}

function buildOrganizationNode() {
  const sameAs = ABOUT_DATA.team.founders
    .flatMap((f) => [f.portfolio?.url, f.linkedin?.url, f.github?.url])
    .filter(Boolean);

  return {
    '@type': 'ProfessionalService',
    '@id': `${SITE_META.domain}/#organization`,
    name: SITE_META.brandName,
    alternateName: ['Harmony ITC', 'HarmonyITC'],
    url: `${SITE_META.domain}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_META.domain}/harmony-icon.png`,
      width: 256,
      height: 256
    },
    image: SITE_META.ogImage,
    email: `mailto:${SITE_META.email}`,
    description: ROUTE_SEO_CONFIG.home.description,
    areaServed: ['Philippines', 'Rizal', 'Worldwide (Remote)'],
    founder: ABOUT_DATA.team.founders.map((f) => ({
      '@type': 'Person',
      '@id': `${SITE_META.domain}/about#${f.id}`,
      name: f.name,
      jobTitle: f.role
    })),
    knowsAbout: [
      'Custom Web Platforms',
      'Operations Systems & Admin Dashboards',
      'Cross-Platform Mobile Field Apps',
      'Digital Customer & Billing Portals',
      'Vue 3',
      'Flutter',
      'REST API Architecture'
    ],
    sameAs,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Harmony IT Consultancy Engineering Services',
      itemListElement: HOME_DATA.capabilitiesSection.items.map((cap, idx) => ({
        '@type': 'Offer',
        position: idx + 1,
        itemOffered: {
          '@type': 'Service',
          name: cap.title,
          description: cap.summary
        }
      }))
    }
  };
}

function buildWebSiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_META.domain}/#website`,
    url: `${SITE_META.domain}/`,
    name: SITE_META.brandName,
    alternateName: 'Harmony ITC',
    inLanguage: 'en',
    publisher: {
      '@id': `${SITE_META.domain}/#organization`
    }
  };
}

function buildBreadcrumbList(pageName, pageUrl) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_META.domain}/`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: pageName,
        item: pageUrl
      }
    ]
  };
}

// Gene - Dec, 26, 2026: support 3-level BreadcrumbList and SoftwareApplication JSON-LD for /projects/:slug
/*
export function buildRouteJsonLd(routeName = 'home', routePath) {
  const meta = getRouteSeoMeta(routeName, routePath);
*/
export function buildRouteJsonLd(routeName = 'home', routePath, options = {}) {
  const meta = getRouteSeoMeta(routeName, routePath, options);
  if (!meta.indexable || !meta.canonicalUrl) {
    return null;
  }

  const graph = [buildOrganizationNode(), buildWebSiteNode()];

  if (meta.routeName === 'project-detail' && meta.slug) {
    const project = findProjectBySlug(meta.slug);
    if (project) {
      const appNode = {
        '@type': 'SoftwareApplication',
        '@id': `${meta.canonicalUrl}#software`,
        name: project.title,
        description: project.desc,
        applicationCategory:
          project.platform === 'mobile' ? 'BusinessApplication' : 'WebApplication',
        operatingSystem:
          project.platform === 'mobile' ? 'iOS, Android' : 'Web Browser',
        creator: { '@id': `${SITE_META.domain}/#organization` },
        ...(project.liveUrl ? { url: project.liveUrl } : {}),
        ...(project.platform === 'mobile' && project.liveUrl ? { downloadUrl: project.liveUrl } : {})
      };
      graph.push({
        '@type': 'WebPage',
        '@id': `${meta.canonicalUrl}#webpage`,
        url: meta.canonicalUrl,
        name: meta.title,
        description: meta.description,
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_META.domain}/#website` },
        breadcrumb: { '@id': `${meta.canonicalUrl}#breadcrumb` },
        mainEntity: { '@id': `${meta.canonicalUrl}#software` }
      });
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${meta.canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_META.domain}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_META.domain}/projects` },
          { '@type': 'ListItem', position: 3, name: project.title, item: meta.canonicalUrl }
        ]
      });
      graph.push(appNode);
      return { '@context': 'https://schema.org', '@graph': graph };
    }
  }

  if (meta.routeName === 'home') {
    graph.push({
      '@type': 'WebPage',
      '@id': `${SITE_META.domain}/#webpage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE_META.domain}/#website` },
      about: { '@id': `${SITE_META.domain}/#organization` }
    });
  } else if (meta.routeName === 'about') {
    graph.push({
      '@type': 'AboutPage',
      '@id': `${meta.canonicalUrl}#webpage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE_META.domain}/#website` },
      breadcrumb: { '@id': `${meta.canonicalUrl}#breadcrumb` },
      mainEntity: { '@id': `${SITE_META.domain}/#organization` }
    });
    graph.push(buildBreadcrumbList('About Us', meta.canonicalUrl));
    for (const founder of ABOUT_DATA.team.founders) {
      const sameAs = [founder.portfolio?.url, founder.linkedin?.url, founder.github?.url].filter(Boolean);
      graph.push({
        '@type': 'Person',
        '@id': `${SITE_META.domain}/about#${founder.id}`,
        name: founder.name,
        jobTitle: founder.role,
        description: founder.bio,
        worksFor: { '@id': `${SITE_META.domain}/#organization` },
        ...(sameAs.length ? { sameAs } : {})
      });
    }
  } else if (meta.routeName === 'projects') {
    // Gene - Dec, 19, 2026: expose iOS downloadUrl and put iOS first now that App Store build is live
    /*
    const projectEntities = PROJECTS_DATA.projects.map((p) => ({
      '@type': 'SoftwareApplication',
      '@id': `${meta.canonicalUrl}#${p.id}`,
      name: p.title,
      description: p.desc,
      applicationCategory:
        p.platform === 'mobile' ? 'BusinessApplication' : 'WebApplication',
      operatingSystem:
        p.platform === 'mobile' ? 'Android, iOS' : 'Web Browser',
      creator: { '@id': `${SITE_META.domain}/#organization` },
      ...(p.liveUrl ? { url: p.liveUrl } : {})
    }));
    */
    const projectEntities = PROJECTS_DATA.projects.map((p) => ({
      '@type': 'SoftwareApplication',
      '@id': `${meta.canonicalUrl}#${p.id}`,
      name: p.title,
      description: p.desc,
      applicationCategory:
        p.platform === 'mobile' ? 'BusinessApplication' : 'WebApplication',
      operatingSystem:
        p.platform === 'mobile' ? 'iOS, Android' : 'Web Browser',
      creator: { '@id': `${SITE_META.domain}/#organization` },
      ...(p.liveUrl ? { url: p.liveUrl } : {}),
      ...(p.platform === 'mobile' && p.liveUrl ? { downloadUrl: p.liveUrl } : {})
    }));

    graph.push({
      '@type': 'CollectionPage',
      '@id': `${meta.canonicalUrl}#webpage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE_META.domain}/#website` },
      breadcrumb: { '@id': `${meta.canonicalUrl}#breadcrumb` },
      mainEntity: { '@id': `${meta.canonicalUrl}#itemlist` }
    });
    graph.push(buildBreadcrumbList('Projects', meta.canonicalUrl));
    graph.push({
      '@type': 'ItemList',
      '@id': `${meta.canonicalUrl}#itemlist`,
      name: 'SwitchFiber Platforms by Harmony IT Consultancy',
      itemListElement: projectEntities.map((app, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: app
      }))
    });
  } else if (meta.routeName === 'contact') {
    graph.push({
      '@type': 'ContactPage',
      '@id': `${meta.canonicalUrl}#webpage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE_META.domain}/#website` },
      breadcrumb: { '@id': `${meta.canonicalUrl}#breadcrumb` },
      mainEntity: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: SITE_META.email,
        availableLanguage: ['English', 'Filipino']
      }
    });
    graph.push(buildBreadcrumbList('Contact Us', meta.canonicalUrl));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}

function renderStaticShell(mainBodyHtml) {
  const navLinks = NAV_ITEMS.map(
    (item) => `<a href="${escapeHtmlAttr(item.to)}">${escapeHtml(item.label)}</a>`
  ).join(' ');

  // Gene - Nov, 29, 2026: Removed redundant ITC abbreviation from static prerender header brand anchor
  // const brandAnchorHtml = '<a href="/" class="brand-logo" aria-label="Harmony IT Consultancy Home">Harmony ITC — IT Consultancy</a>';
  const brandAnchorHtml = '<a href="/" class="brand-logo" aria-label="Harmony IT Consultancy Home">Harmony — IT Consultancy</a>';

// Gene - Dec, 26, 2026: style static prerender shell on the slate-navy surface so cold loads do not flash unstyled text
/*
  return `<div class="app-shell">
  <header class="site-header">
    <div class="header-inner">
      ${brandAnchorHtml}
      <nav class="nav-links" aria-label="Main Navigation">${navLinks}</nav>
    </div>
  </header>
  <main id="main-content" class="section-inner" style="padding: 3rem 1.5rem;">
    ${mainBodyHtml}
  </main>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-micro-row">
        <span>&copy; ${SITE_META.copyrightYear} ${escapeHtml(SITE_META.brandName)}. All rights reserved.</span>
        <nav class="footer-micro-links" aria-label="Footer Navigation">${navLinks} <a href="mailto:${escapeHtmlAttr(SITE_META.email)}">${escapeHtml(SITE_META.email)}</a></nav>
      </div>
    </div>
  </footer>
</div>`;
*/
  return `<div class="app-shell" style="background:#17395c;color:#fdffff;min-height:100vh;">
  <header class="site-header">
    <div class="header-inner">
      ${brandAnchorHtml}
      <nav class="nav-links" aria-label="Main Navigation">${navLinks}</nav>
    </div>
  </header>
  <main id="main-content" class="section-inner" style="padding: 4.5rem 2rem 3rem; max-width: 1200px; margin: 0 auto;">
    ${mainBodyHtml}
  </main>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-micro-row">
        <span>&copy; ${SITE_META.copyrightYear} ${escapeHtml(SITE_META.brandName)}. All rights reserved.</span>
        <nav class="footer-micro-links" aria-label="Footer Navigation">${navLinks} <a href="mailto:${escapeHtmlAttr(SITE_META.email)}">${escapeHtml(SITE_META.email)}</a></nav>
      </div>
    </div>
  </footer>
</div>`;
}

// Gene - Dec, 26, 2026: add static prerender HTML generator for dedicated /projects/:slug case studies
/*
export function buildPrerenderAppHtml(routeName = 'home') {
*/
export function buildPrerenderAppHtml(routeName = 'home', options = {}) {
  if (routeName === 'project-detail') {
    const project = findProjectBySlug(options.slug);
    if (!project) {
      return buildPrerenderAppHtml('not-found');
    }
    const modulesHtml = (project.caseStudy.modules || [])
      .map(
        (m) => `<li><strong>${escapeHtml(m.title)}:</strong> ${escapeHtml(m.detail)}</li>`
      )
      .join('\n      ');
    const liveHtml = project.liveUrl
      ? `<p><a href="${escapeHtmlAttr(project.liveUrl)}" rel="noopener noreferrer">${escapeHtml(project.caseStudy.liveHostText || project.liveUrl)}</a></p>`
      : '';
    return renderStaticShell(`
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/projects">Projects</a> / <span>${escapeHtml(project.subtitle)}</span></nav>
    <section>
      <p>${escapeHtml(project.caseStudy.eyebrow)}</p>
      <h1>${escapeHtml(project.caseStudy.title)}</h1>
      <p>${escapeHtml(project.desc)}</p>
      ${liveHtml}
    </section>
    <section>
      <h2>Operational Context</h2>
      <p>${escapeHtml(project.caseStudy.challenge)}</p>
      <h2>Delivered Platform Solution</h2>
      <p>${escapeHtml(project.caseStudy.solution)}</p>
      ${modulesHtml ? `<h2>Shipped Modules</h2><ul>${modulesHtml}</ul>` : ''}
    </section>`);
  }
  if (routeName === 'about') {
    const foundersHtml = ABOUT_DATA.team.founders
      .map(
        (f) => `<article>
        <h3>${escapeHtml(f.name)} — ${escapeHtml(f.role)}</h3>
        <p>${escapeHtml(f.bio)}</p>
      </article>`
      )
      .join('\n      ');
    const stepsHtml = ABOUT_DATA.process.steps
      .map(
        (s) => `<li><strong>${escapeHtml(s.num)} ${escapeHtml(s.title)}:</strong> ${escapeHtml(s.desc)}</li>`
      )
      .join('\n      ');

    return renderStaticShell(`
    <section>
      <p>${escapeHtml(ABOUT_DATA.hero.eyebrow)}</p>
      <h1>${escapeHtml(`${ABOUT_DATA.hero.titleStart} ${ABOUT_DATA.hero.titleAccent} ${ABOUT_DATA.hero.titleEnd}`)}</h1>
      <p>${escapeHtml(ABOUT_DATA.hero.lead)}</p>
    </section>
    <section>
      <h2>${escapeHtml(`${ABOUT_DATA.team.headingLead} ${ABOUT_DATA.team.headingAccent}`)}</h2>
      ${foundersHtml}
    </section>
    <section>
      <h2>${escapeHtml(`${ABOUT_DATA.process.headingLead} ${ABOUT_DATA.process.headingAccent}`)}</h2>
      <ol>${stepsHtml}</ol>
    </section>`);
  }

  if (routeName === 'projects') {
    const projectsHtml = PROJECTS_DATA.projects
      .map(
        (p) => `<article>
        <h2>${escapeHtml(p.title)}</h2>
        <p>${escapeHtml(p.desc)}</p>
        <p>${escapeHtml(p.caseStudy.solution)}</p>
      </article>`
      )
      .join('\n      ');

    return renderStaticShell(`
    <section>
      <p>${escapeHtml(PROJECTS_DATA.hero.eyebrow)}</p>
      <h1>${escapeHtml(`${PROJECTS_DATA.hero.titleStart} ${PROJECTS_DATA.hero.titleAccent} ${PROJECTS_DATA.hero.titleEnd}`)}</h1>
      <p>${escapeHtml(PROJECTS_DATA.hero.lead)}</p>
    </section>
    <section>
      ${projectsHtml}
    </section>`);
  }

  if (routeName === 'contact') {
    const scopesHtml = CONTACT_DATA.briefBuilder.priorities
      .map((item) => `<li>${escapeHtml(item.title)}</li>`)
      .join('');

    return renderStaticShell(`
    <section>
      <p>${escapeHtml(CONTACT_DATA.hero.eyebrow)}</p>
      <h1>${escapeHtml(`${CONTACT_DATA.hero.titleStart} ${CONTACT_DATA.hero.titleAccent} ${CONTACT_DATA.hero.titleEnd}`)}</h1>
      <p>${escapeHtml(CONTACT_DATA.directNote)}</p>
      <p>Email: <a href="mailto:${escapeHtmlAttr(SITE_META.email)}">${escapeHtml(SITE_META.email)}</a></p>
      <h2>Project Inquiry Form</h2>
      <ul>${scopesHtml}</ul>
    </section>`);
  }

  if (routeName === 'not-found') {
    return renderStaticShell(`
    <section>
      <p>404 · Page Not Found</p>
      <h1>This page doesn't exist.</h1>
      <p>Return to <a href="/">Harmony IT Consultancy Home</a> or browse <a href="/projects">Selected Work</a>.</p>
    </section>`);
  }

  const capsHtml = HOME_DATA.capabilitiesSection.items
    .map(
      (cap) => `<article>
        <h3>${escapeHtml(cap.num)} ${escapeHtml(cap.title)}</h3>
        <p>${escapeHtml(cap.summary)}</p>
      </article>`
    )
    .join('\n      ');

  const workHtml = PROJECTS_DATA.projects
    .map(
      (p) => `<article>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.shortDesc)}</p>
      </article>`
    )
    .join('\n      ');

  return renderStaticShell(`
    <section>
      <p>${escapeHtml(HOME_DATA.eyebrow)}</p>
      <h1>${escapeHtml(HOME_DATA.headlineLines.join(' '))}</h1>
      <p>${escapeHtml(HOME_DATA.lead)}</p>
    </section>
    <section>
      <h2>${escapeHtml(`${HOME_DATA.capabilitiesSection.headingLead} ${HOME_DATA.capabilitiesSection.headingAccent}`)}</h2>
      ${capsHtml}
    </section>
    <section>
      <h2>${escapeHtml(`${HOME_DATA.featuredWork.headingLead} ${HOME_DATA.featuredWork.headingAccent}`)}</h2>
      ${workHtml}
    </section>`);
}
