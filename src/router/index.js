// Gene - Nov, 23, 2026: Vue Router 4 history configuration, route metadata, canonical/OG synchronization, and hash scrolling
// Gene - Nov, 29, 2026: Connected shared seoMeta helper for unified route titles, robots noindex on 404, canonical sync, and dynamic JSON-LD
import { createRouter, createWebHistory } from 'vue-router';
import { SITE_META } from '@/data/siteContent';
import { getRouteSeoMeta, buildRouteJsonLd } from '@/utils/seoMeta';
import HomeView from '@/views/HomeView.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: getRouteSeoMeta('home', '/')
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/views/AboutView.vue'),
    meta: getRouteSeoMeta('about', '/about')
  },
  {
    path: '/projects',
    name: 'projects',
    component: () => import('@/views/ProjectsView.vue'),
    meta: getRouteSeoMeta('projects', '/projects')
  },
  // Gene - Dec, 26, 2026: add dedicated /projects/:slug route for shareable case studies
  {
    path: '/projects/:slug',
    name: 'project-detail',
    component: () => import('@/views/ProjectDetailView.vue'),
    meta: getRouteSeoMeta('projects', '/projects')
  },
  {
    path: '/contact',
    name: 'contact',
    component: () => import('@/views/ContactView.vue'),
    meta: getRouteSeoMeta('contact', '/contact')
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: getRouteSeoMeta('not-found', '/404')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    return { top: 0 };
  }
});

/*
function setMetaContent(selector, content) {
  const el = document.querySelector(selector);
  if (el && content) {
    el.setAttribute('content', content);
  }
}

router.afterEach((to) => {
  const { title, description } = to.meta || {};
  const resolvedTitle = title || `${SITE_META.brandName}`;
  const canonicalPath = to.path === '/' ? '/' : to.path.replace(/\/+$/, '');
  const canonicalUrl = `${SITE_META.domain}${canonicalPath}`;

  document.title = resolvedTitle;
  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', resolvedTitle);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[property="og:url"]', canonicalUrl);
  setMetaContent('meta[name="twitter:title"]', resolvedTitle);
  setMetaContent('meta[name="twitter:description"]', description);

  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.setAttribute('href', canonicalUrl);
  }
});
*/
function setMetaContent(selector, attrName, attrVal, content) {
  let el = document.querySelector(selector);
  if (!el && content) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  if (el && content) {
    el.setAttribute('content', content);
  }
}

router.afterEach((to) => {
  // Gene - Dec, 26, 2026: resolve per-slug SEO metadata and JSON-LD for dedicated /projects/:slug case studies
  /*
  const routeKey = typeof to.name === 'string' ? to.name : 'not-found';
  const seo = getRouteSeoMeta(routeKey, to.path);
  */
  const routeKey = typeof to.name === 'string' ? to.name : 'not-found';
  const slug = typeof to.params?.slug === 'string' ? to.params.slug : undefined;
  const seo = getRouteSeoMeta(routeKey, to.path, { slug });
  const resolvedTitle = seo.title || SITE_META.brandName;

  document.title = resolvedTitle;
  setMetaContent('meta[name="description"]', 'name', 'description', seo.description);
  setMetaContent('meta[name="robots"]', 'name', 'robots', seo.robots);
  setMetaContent('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
  setMetaContent('meta[property="og:description"]', 'property', 'og:description', seo.description);
  setMetaContent('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl || `${SITE_META.domain}/`);
  setMetaContent('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedTitle);
  setMetaContent('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

  let canonicalEl = document.querySelector('link[rel="canonical"]');
  if (seo.canonicalUrl) {
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', seo.canonicalUrl);
  } else if (canonicalEl) {
    canonicalEl.remove();
  }

  // const jsonLdPayload = buildRouteJsonLd(routeKey, to.path);
  const jsonLdPayload = buildRouteJsonLd(routeKey, to.path, { slug });
  let jsonLdEl = document.getElementById('harmony-seo-jsonld');
  if (jsonLdPayload) {
    if (!jsonLdEl) {
      jsonLdEl = document.createElement('script');
      jsonLdEl.id = 'harmony-seo-jsonld';
      jsonLdEl.type = 'application/ld+json';
      document.head.appendChild(jsonLdEl);
    }
    jsonLdEl.textContent = JSON.stringify(jsonLdPayload);
  } else if (jsonLdEl) {
    jsonLdEl.remove();
  }
});

export default router;
