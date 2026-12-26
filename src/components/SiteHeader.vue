<!-- Gene - Nov, 23, 2026: Sticky matte slate-navy site header and accessible mobile drawer -->
<!-- Gene - Dec, 26, 2026: add Cmd+K trigger, /projects/* active link match, mobile drawer focus trap, and click-outside backdrop -->
<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { NAV_ITEMS, DISPLAY_CONFIG } from '@/data/siteContent';
// Gene - Nov, 29, 2026: Replaced PNG brand lockup with reusable Illuminated h vector component
// import { BRAND_ASSETS } from '@/data/mediaAssets';
import HarmonyLogoMark from '@/components/HarmonyLogoMark.vue';
import { setBodyScrollLock } from '@/composables/useScrollLock';
import { useCommandPalette } from '@/composables/useCommandPalette';

const route = useRoute();
const { openCommandPalette } = useCommandPalette();
const menuOpen = ref(false);
const toggleBtnRef = ref(null);
const drawerRef = ref(null);
// Gene - Nov, 24, 2026: Added scroll-aware translucent glass header state
const isScrolled = ref(false);

function updateScrollState() {
  isScrolled.value = (window.scrollY || document.documentElement.scrollTop || 0) > 24;
}

/*
function isNavActive(to) {
  return route.path === to;
}
*/
function isNavActive(to) {
  if (to === '/projects') {
    return route.path === '/projects' || route.path.startsWith('/projects/');
  }
  return route.path === to;
}

async function setMenuOpen(next, restoreFocus = false) {
  menuOpen.value = next;
  setBodyScrollLock('mobile-drawer', next);
  if (next) {
    await nextTick();
    const firstLink = drawerRef.value?.querySelector('a[href], button:not([disabled])');
    firstLink?.focus();
  } else if (restoreFocus) {
    toggleBtnRef.value?.focus();
  }
}

function toggleMenu() {
  setMenuOpen(!menuOpen.value, menuOpen.value);
}

function openQuickJump(event) {
  if (menuOpen.value) {
    setMenuOpen(false);
  }
  openCommandPalette(event?.currentTarget || null);
}

function onKeyDown(e) {
  if (!menuOpen.value) return;
  if (e.key === 'Escape') {
    setMenuOpen(false, true);
    return;
  }
  if (e.key === 'Tab' && drawerRef.value) {
    const focusables = [
      toggleBtnRef.value,
      ...Array.from(drawerRef.value.querySelectorAll('a[href], button:not([disabled])'))
    ].filter(Boolean);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

watch(
  () => route.fullPath,
  () => {
    if (menuOpen.value) {
      setMenuOpen(false);
    }
  }
);

onMounted(() => {
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('scroll', updateScrollState);
  setBodyScrollLock('mobile-drawer', false);
});
</script>

<template>
  <header class="site-header" :class="{ 'site-header--scrolled': isScrolled }">
    <div class="header-inner">
      <RouterLink to="/" class="brand-logo" aria-label="Harmony IT Consultancy Home">
        <!-- Gene - Nov, 24, 2026: Replaced white rectangular brand pill with sleek dark-mode harmony icon + lowercase wordmark lockup -->
        <!--
        <img
          :src="BRAND_ASSETS.logo"
          alt="Harmony IT Consultancy"
          class="brand-logo-img"
          width="760"
          height="224"
          fetchpriority="high"
          decoding="async"
        />
        -->
        <!-- Gene - Nov, 29, 2026: Upgraded header lockup to Concept 03 Illuminated h pure-vector mark + ITC tag -->
        <!--
        <span class="brand-mark-wrap" aria-hidden="true">
          <img
            :src="BRAND_ASSETS.icon"
            alt=""
            class="brand-icon-img"
            width="64"
            height="64"
            fetchpriority="high"
            decoding="async"
          />
        </span>
        <span class="brand-wordmark-group">
          <span class="brand-wordmark">harmony</span>
          <span class="brand-subword">IT CONSULTANCY</span>
        </span>
        -->
        <HarmonyLogoMark variant="header" />
      </RouterLink>

      <div class="header-right">
        <nav class="nav-links" aria-label="Main Navigation">
          <RouterLink
            v-for="item in NAV_ITEMS"
            :key="item.key"
            :to="item.to"
            class="nav-link"
            :class="{ active: isNavActive(item.to) }"
            :aria-current="isNavActive(item.to) ? 'page' : undefined"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <button
          type="button"
          class="header-cmd-btn mono-tag"
          aria-label="Open quick navigation palette (Command K)"
          title="Quick jump (Cmd/Ctrl + K)"
          @click="openQuickJump($event)"
        >
          <span>Jump</span>
          <kbd class="header-cmd-kbd">&#8984;K</kbd>
        </button>

        <RouterLink v-if="DISPLAY_CONFIG.showHeaderCta" to="/contact" class="cta-pill-btn">
          <span>Let's Start</span>
          <span class="cta-arrow-pocket" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </span>
        </RouterLink>
      </div>

      <button
        ref="toggleBtnRef"
        id="mobile-nav-toggle"
        type="button"
        class="mobile-nav-toggle"
        :class="{ active: menuOpen }"
        aria-label="Toggle mobile menu"
        aria-controls="mobile-drawer"
        :aria-expanded="String(menuOpen)"
        @click="toggleMenu"
      >
        <span class="hamburger-line" />
        <span class="hamburger-line" />
        <span class="hamburger-line" />
      </button>
    </div>
  </header>

  <div
    v-if="menuOpen"
    class="mobile-drawer-backdrop"
    aria-hidden="true"
    @click="setMenuOpen(false, true)"
  />

  <nav
    ref="drawerRef"
    id="mobile-drawer"
    class="mobile-drawer"
    :class="{ open: menuOpen }"
    aria-label="Mobile Navigation"
    :aria-hidden="String(!menuOpen)"
  >
    <RouterLink
      v-for="item in NAV_ITEMS"
      :key="item.key"
      :to="item.to"
      class="nav-link"
      :class="{ active: isNavActive(item.to) }"
      :aria-current="isNavActive(item.to) ? 'page' : undefined"
      :tabindex="menuOpen ? 0 : -1"
      @click="setMenuOpen(false)"
    >
      {{ item.label }}
    </RouterLink>

    <button
      type="button"
      class="mobile-drawer-cmd-btn"
      :tabindex="menuOpen ? 0 : -1"
      @click="openQuickJump($event)"
    >
      <span>Quick Search &amp; Actions</span>
      <kbd class="header-cmd-kbd mono-tag">&#8984;K</kbd>
    </button>

    <div v-if="DISPLAY_CONFIG.showHeaderCta" class="mobile-drawer-cta-wrap">
      <RouterLink
        to="/contact"
        class="cta-pill-btn cta-lg mobile-drawer-cta"
        :tabindex="menuOpen ? 0 : -1"
        @click="setMenuOpen(false)"
      >
        <span>Let's Start</span>
        <span class="cta-arrow-pocket" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </span>
      </RouterLink>
    </div>
  </nav>
</template>
