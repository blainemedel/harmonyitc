<!-- Gene - Nov, 23, 2026: Minimalist site footer with navigation links, email, and giant harmony wordmark -->
<!-- Gene - Dec, 26, 2026: add subtle motion pause toggle and Cmd+K jump button in footer micro-row -->
<script setup>
import { RouterLink } from 'vue-router';
import { NAV_ITEMS, SITE_META } from '@/data/siteContent';
// Gene - Nov, 29, 2026: Added Illuminated h vector wordmark component for SiteFooter
import HarmonyLogoMark from '@/components/HarmonyLogoMark.vue';
import { useMotionPreference } from '@/composables/useMotionPreference';
import { useCommandPalette } from '@/composables/useCommandPalette';
import { useClipboard } from '@/composables/useClipboard';

defineProps({
  isHome: {
    type: Boolean,
    default: false
  }
});

const { isReduced, osReduced, toggleMotionPreference } = useMotionPreference();
const { openCommandPalette } = useCommandPalette();
const { showToast } = useClipboard();

function handleToggleMotion() {
  if (osReduced.value) return;
  const paused = toggleMotionPreference();
  showToast(paused ? 'Ambient motion paused' : 'Ambient motion resumed');
}
</script>

<template>
  <footer class="site-footer" :class="{ 'site-footer--home': isHome }">
    <div class="footer-inner">
      <!-- Gene - Nov, 24, 2026: Added sleek architectural top hairline rule for footer continuity -->
      <div class="footer-top-rule" aria-hidden="true" />
      <div class="footer-micro-row">
        <!-- Gene - Nov, 30, 2026: Added compact 2-letter HC Signal colophon mark beside footer copyright -->
        <!-- <span>&copy; {{ SITE_META.copyrightYear }} {{ SITE_META.brandName }}. All rights reserved.</span> -->
        <span class="footer-brand-copy">
          <HarmonyLogoMark variant="icon" class="footer-micro-mark" aria-hidden="true" />
          <span>&copy; {{ SITE_META.copyrightYear }} {{ SITE_META.brandName }}. All rights reserved.</span>
        </span>
        <nav class="footer-micro-links" aria-label="Footer Navigation">
          <RouterLink v-for="item in NAV_ITEMS" :key="item.key" :to="item.to">
            {{ item.label }}
          </RouterLink>
          <a :href="`mailto:${SITE_META.email}`">{{ SITE_META.email }}</a>
          <button
            type="button"
            class="footer-utility-btn mono-tag"
            :disabled="osReduced"
            :aria-pressed="String(isReduced)"
            :title="osReduced ? 'Reduced motion enabled by system settings' : 'Toggle ambient motion'"
            @click="handleToggleMotion"
          >
            {{ osReduced ? 'Motion: OS Reduced' : isReduced ? 'Motion: Paused' : 'Motion: Live' }}
          </button>
          <button
            type="button"
            class="footer-utility-btn mono-tag"
            aria-label="Open quick navigation palette"
            @click="openCommandPalette($event.currentTarget)"
          >
            &#8984;K
          </button>
        </nav>
      </div>
    </div>
    <div class="footer-wordmark-wrap" aria-hidden="true">
      <!-- Gene - Nov, 29, 2026: Upgraded giant footer wordmark to Illuminated h vector mark while preserving parallax hook -->
      <!-- <span class="footer-giant-wordmark">harmony</span> -->
      <HarmonyLogoMark variant="footer" :is-home="isHome" />
    </div>
  </footer>
</template>
