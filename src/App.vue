<!-- Gene - Nov, 24, 2026: Added route transition, BackToTop, and route-aware scroll progress refresh -->
<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, RouterView } from 'vue-router';
import AmbientBackdrop from '@/components/AmbientBackdrop.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import BackToTop from '@/components/BackToTop.vue';
// Gene - Dec, 26, 2026: mount global Cmd+K CommandPalette and initialize shared motion preference
import CommandPalette from '@/components/CommandPalette.vue';
import { useClipboard } from '@/composables/useClipboard';
import { useMotionPreference } from '@/composables/useMotionPreference';

const route = useRoute();
const { toastVisible, toastMessage } = useClipboard();
useMotionPreference();

const scrollProgressPct = ref(0);
let progressRaf = 0;

function updateProgress() {
  progressRaf = 0;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgressPct.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
}

function scheduleProgress() {
  if (!progressRaf) {
    progressRaf = requestAnimationFrame(updateProgress);
  }
}

watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    scheduleProgress();
  }
);

onMounted(() => {
  window.addEventListener('scroll', scheduleProgress, { passive: true });
  window.addEventListener('resize', scheduleProgress, { passive: true });
  updateProgress();
});

onBeforeUnmount(() => {
  if (progressRaf) {
    cancelAnimationFrame(progressRaf);
    progressRaf = 0;
  }
  window.removeEventListener('scroll', scheduleProgress);
  window.removeEventListener('resize', scheduleProgress);
});
</script>

<template>
  <div class="app-shell">
    <!-- Gene - Nov, 29, 2026: Added skip-to-content accessibility link and #main-content landmark -->
    <a href="#main-content" class="skip-to-content">Skip to main content</a>

    <div
      class="scroll-progress-bar"
      :style="{ width: `${scrollProgressPct}%` }"
      aria-hidden="true"
    />

    <AmbientBackdrop />

    <SiteHeader />

    <!-- <main> -->
    <main id="main-content" tabindex="-1">
      <RouterView v-slot="{ Component }">
        <Transition name="route-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <SiteFooter :is-home="route.name === 'home'" />

    <BackToTop />

    <CommandPalette />

    <div
      id="copied-toast"
      class="copied-toast"
      :class="{ show: toastVisible }"
      role="status"
      aria-live="polite"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      <span class="toast-text">{{ toastMessage }}</span>
    </div>
  </div>
</template>
