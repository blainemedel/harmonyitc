// Gene - Dec, 26, 2026: shared open/close state for the global Cmd+K command palette
import { ref } from 'vue';

const isOpen = ref(false);
let openerEl = null;

export function openCommandPalette(triggerEl = null) {
  openerEl = triggerEl || (typeof document !== 'undefined' ? document.activeElement : null);
  isOpen.value = true;
}

export function closeCommandPalette(restoreFocus = true) {
  isOpen.value = false;
  if (restoreFocus && openerEl && typeof openerEl.focus === 'function') {
    const el = openerEl;
    openerEl = null;
    requestAnimationFrame(() => el.focus());
  } else {
    openerEl = null;
  }
}

export function toggleCommandPalette(triggerEl = null) {
  if (isOpen.value) {
    closeCommandPalette(true);
  } else {
    openCommandPalette(triggerEl);
  }
}

export function useCommandPalette() {
  return {
    isOpen,
    openCommandPalette,
    closeCommandPalette,
    toggleCommandPalette
  };
}
