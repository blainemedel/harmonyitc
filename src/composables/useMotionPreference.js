// Gene - Dec, 26, 2026: shared motion preference and hero-visibility state to keep canvases synced and pauseable
import { ref, computed } from 'vue';

const STORAGE_KEY = 'harmonyitc:motion-paused';

const osReduced = ref(false);
const userPaused = ref(false);
const heroVisible = ref(false);
let initialized = false;

function syncDocumentClass() {
  if (typeof document === 'undefined') return;
  const paused = osReduced.value || userPaused.value;
  document.documentElement.classList.toggle('motion-paused', paused);
}

function initMotionPreference() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  try {
    userPaused.value = window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch (_) {
    userPaused.value = false;
  }

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    osReduced.value = mq.matches;
    const onChange = (e) => {
      osReduced.value = e.matches;
      syncDocumentClass();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onChange);
    }
  }

  syncDocumentClass();
}

const isReduced = computed(() => osReduced.value || userPaused.value);

export function toggleMotionPreference() {
  initMotionPreference();
  userPaused.value = !userPaused.value;
  try {
    window.localStorage.setItem(STORAGE_KEY, userPaused.value ? '1' : '0');
  } catch (_) {
    // Ignore private-mode storage errors
  }
  syncDocumentClass();
  return userPaused.value;
}

export function setHeroVisible(visible) {
  heroVisible.value = Boolean(visible);
}

export function useMotionPreference() {
  initMotionPreference();
  return {
    osReduced,
    userPaused,
    isReduced,
    heroVisible,
    toggleMotionPreference,
    setHeroVisible
  };
}
