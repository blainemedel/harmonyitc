<!-- Gene - Dec, 26, 2026: dedicated shareable case study page for /projects/:slug with architecture breakdown and lightbox zoom -->
<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { PROJECTS_DATA } from '@/data/siteContent';
import { PROJECT_THUMBNAILS, PROJECT_THUMBNAILS_WEBP } from '@/data/mediaAssets';
import SwitchFiberEcosystem from '@/components/SwitchFiberEcosystem.vue';
import UnifiedCtaStrip from '@/components/UnifiedCtaStrip.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import { setBodyScrollLock } from '@/composables/useScrollLock';
import { useParallaxMotion } from '@/composables/useParallaxMotion';

const route = useRoute();
const viewRef = ref(null);
useParallaxMotion(viewRef);

const projectIndex = computed(() =>
  PROJECTS_DATA.projects.findIndex((p) => p.id === String(route.params.slug || ''))
);

const project = computed(() =>
  projectIndex.value >= 0 ? PROJECTS_DATA.projects[projectIndex.value] : null
);

const adjacentProjects = computed(() => {
  if (projectIndex.value < 0) return { prev: null, next: null };
  const list = PROJECTS_DATA.projects;
  const prev = list[(projectIndex.value - 1 + list.length) % list.length];
  const next = list[(projectIndex.value + 1) % list.length];
  return { prev, next };
});

const zoomOpen = ref(false);
const previewBtnRef = ref(null);
const lightboxCloseBtnRef = ref(null);

async function openZoom() {
  zoomOpen.value = true;
  setBodyScrollLock('case-lightbox', true);
  await nextTick();
  lightboxCloseBtnRef.value?.focus();
}

async function closeZoom() {
  zoomOpen.value = false;
  setBodyScrollLock('case-lightbox', false);
  await nextTick();
  previewBtnRef.value?.focus();
}

function handleKeyDown(e) {
  if (!zoomOpen.value) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeZoom();
  } else if (e.key === 'Tab') {
    e.preventDefault();
    lightboxCloseBtnRef.value?.focus();
  }
}

watch(
  () => route.params.slug,
  () => {
    if (zoomOpen.value) {
      zoomOpen.value = false;
      setBodyScrollLock('case-lightbox', false);
    }
  }
);

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown);
  setBodyScrollLock('case-lightbox', false);
});
</script>

<template>
  <NotFoundView v-if="!project" />

  <div v-else ref="viewRef" class="case-detail-page">
    <!-- Case Study Editorial Header -->
    <section class="editorial-page-hero case-detail-hero">
      <div class="section-inner">
        <nav class="case-breadcrumb" aria-label="Breadcrumb">
          <RouterLink to="/">Home</RouterLink>
          <span aria-hidden="true">/</span>
          <RouterLink to="/projects">Projects</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="case-breadcrumb-current" aria-current="page">{{ project.subtitle }}</span>
        </nav>

        <div class="case-detail-kicker">
          <span class="page-eyebrow case-detail-eyebrow">{{ project.caseStudy.eyebrow }}</span>
          <span v-if="project.caseStudy.ecosystemRole" class="mono-tag case-detail-role">
            {{ project.indexNum }} &middot; {{ project.caseStudy.ecosystemRole }}
          </span>
        </div>

        <h1 class="editorial-page-title case-detail-title">
          {{ project.caseStudy.title }}
        </h1>

        <p class="editorial-page-lead case-detail-lead">
          {{ project.desc }}
        </p>

        <div class="case-detail-cta-row">
          <RouterLink
            :to="{ path: '/contact', query: { focus: project.primaryPriority, project: project.id } }"
            class="cta-pill-btn cta-lg"
            data-magnetic
          >
            <span>Build Something Similar</span>
            <span class="cta-arrow-pocket" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          </RouterLink>

          <a
            v-if="project.liveUrl"
            :href="project.liveUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-outline-teal"
            data-magnetic
          >
            <span>{{ project.liveActionLabel }}</span>
            <span aria-hidden="true">&#8599;</span>
          </a>

          <RouterLink to="/projects" class="editorial-text-link">
            <span aria-hidden="true">&larr;</span>
            <span>All SwitchFiber Systems</span>
          </RouterLink>
        </div>

        <div class="ed-line-draw editorial-hero-rule" aria-hidden="true" />
      </div>
    </section>

    <!-- Showcase Media & Metrics Band -->
    <section class="case-detail-showcase-section" aria-label="Platform Preview and Metrics">
      <div class="section-inner">
        <button
          ref="previewBtnRef"
          type="button"
          class="case-detail-media-btn"
          :class="project.thumbModifier"
          :aria-label="`Inspect full-size screenshot of ${project.caseStudy.title}`"
          @click="openZoom"
        >
          <picture>
            <source :srcset="PROJECT_THUMBNAILS_WEBP[project.imageKey]" type="image/webp" />
            <img
              :src="PROJECT_THUMBNAILS[project.imageKey]"
              :alt="project.alt"
              :width="project.width"
              :height="project.height"
              class="case-detail-media-img"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />
          </picture>
          <span class="case-modal-zoom-chip" aria-hidden="true">Inspect full screenshot &#8599;</span>
        </button>

        <div class="case-detail-metrics-strip">
          <div v-for="metric in project.metrics" :key="metric.value" class="case-detail-metric">
            <div class="case-detail-metric-val">{{ metric.value }}</div>
            <div class="case-detail-metric-lbl">{{ metric.label }}</div>
          </div>

          <div v-if="project.caseStudy.liveHostText" class="case-detail-metric">
            <div class="case-detail-metric-val mono-tag case-detail-host-val">
              <a :href="project.liveUrl" target="_blank" rel="noopener noreferrer">
                {{ project.caseStudy.liveHostText }} &#8599;
              </a>
            </div>
            <div class="case-detail-metric-lbl">Live Production / Store Endpoint</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Structured Architecture Breakdown -->
    <section class="case-detail-body-section" aria-label="Architecture and Delivered Modules">
      <div class="section-inner">
        <div class="case-narrative-grid">
          <article class="case-narrative-block ed-reveal">
            <div class="case-block-kicker mono-tag">01 / Operational Context</div>
            <h2 class="case-block-heading">What needed to work better</h2>
            <p class="case-block-copy">{{ project.caseStudy.challenge }}</p>
          </article>

          <article class="case-narrative-block ed-reveal">
            <div class="case-block-kicker mono-tag">02 / Delivered Platform</div>
            <h2 class="case-block-heading">How we engineered the system</h2>
            <p class="case-block-copy">{{ project.caseStudy.solution }}</p>
          </article>
        </div>

        <div v-if="project.caseStudy.architectureNote" class="case-arch-callout ed-reveal">
          <div class="case-block-kicker mono-tag">03 / Architecture Summary</div>
          <p class="case-arch-note">{{ project.caseStudy.architectureNote }}</p>
        </div>

        <div v-if="project.caseStudy.modules?.length" class="case-modules-section">
          <div class="case-block-kicker mono-tag">04 / Shipped Capabilities</div>
          <h2 class="editorial-section-title case-modules-heading">
            <span>Core modules</span>{{ ' ' }}<strong>in production.</strong>
          </h2>

          <div class="case-modules-grid">
            <article
              v-for="(mod, idx) in project.caseStudy.modules"
              :key="mod.title"
              class="case-module-card ed-reveal"
            >
              <div class="case-module-num mono-tag">0{{ idx + 1 }}</div>
              <h3 class="case-module-title">{{ mod.title }}</h3>
              <p class="case-module-detail">{{ mod.detail }}</p>
            </article>
          </div>
        </div>

        <div class="case-stack-section ed-reveal">
          <div class="case-block-kicker mono-tag">05 / Technology Stack</div>
          <div class="case-stack-pills">
            <span v-for="tech in project.caseStudy.techStack" :key="tech" class="cap-deliverable-pill mono-tag">
              {{ tech }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Connected Ecosystem Context -->
    <section class="ecosystem-section" aria-label="SwitchFiber Connected Ecosystem">
      <div class="section-inner">
        <SwitchFiberEcosystem :highlight-project-id="project.id" compact />
      </div>
    </section>

    <!-- Previous / Next Case Study Navigation -->
    <section class="case-pager-section" aria-label="More SwitchFiber Case Studies">
      <div class="section-inner">
        <div class="case-pager-grid">
          <RouterLink
            v-if="adjacentProjects.prev"
            :to="`/projects/${adjacentProjects.prev.id}`"
            class="case-pager-card"
          >
            <span class="case-pager-dir mono-tag">&larr; Previous System</span>
            <span class="case-pager-title">{{ adjacentProjects.prev.title }}</span>
            <span class="case-pager-sub">{{ adjacentProjects.prev.subtitle }}</span>
          </RouterLink>

          <RouterLink
            v-if="adjacentProjects.next"
            :to="`/projects/${adjacentProjects.next.id}`"
            class="case-pager-card case-pager-card--next"
          >
            <span class="case-pager-dir mono-tag">Next System &rarr;</span>
            <span class="case-pager-title">{{ adjacentProjects.next.title }}</span>
            <span class="case-pager-sub">{{ adjacentProjects.next.subtitle }}</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <UnifiedCtaStrip v-bind="PROJECTS_DATA.closingCta" />

    <!-- Teleported Full-Screen Screenshot Lightbox -->
    <Teleport to="body">
      <div
        v-if="zoomOpen"
        class="case-modal-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="`Full screenshot preview of ${project.caseStudy.title}`"
        @click.self="closeZoom"
      >
        <button
          ref="lightboxCloseBtnRef"
          type="button"
          class="case-modal-lightbox-close"
          aria-label="Close zoomed preview"
          @click="closeZoom"
        >
          &times;
        </button>
        <picture>
          <source :srcset="PROJECT_THUMBNAILS_WEBP[project.imageKey]" type="image/webp" />
          <img
            :src="PROJECT_THUMBNAILS[project.imageKey]"
            :alt="project.alt"
            :width="project.width"
            :height="project.height"
            class="case-modal-lightbox-img"
          />
        </picture>
      </div>
    </Teleport>
  </div>
</template>
