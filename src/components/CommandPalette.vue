<!-- Gene - Dec, 26, 2026: accessible teleported Cmd/Ctrl+K command palette for routes, case studies, founders, and quick actions -->
<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { SITE_META } from '@/data/siteContent';
import { buildCommandPaletteItems, filterPaletteItems } from '@/utils/commandPalette';
import { useCommandPalette } from '@/composables/useCommandPalette';
import { useMotionPreference } from '@/composables/useMotionPreference';
import { useClipboard } from '@/composables/useClipboard';
import { setBodyScrollLock } from '@/composables/useScrollLock';

const router = useRouter();
const { isOpen, openCommandPalette, closeCommandPalette, toggleCommandPalette } = useCommandPalette();
const { isReduced, toggleMotionPreference } = useMotionPreference();
const { copyTextToClipboard, showToast } = useClipboard();

const query = ref('');
const activeIndex = ref(0);
const inputRef = ref(null);

const allItems = computed(() => buildCommandPaletteItems({ motionPaused: isReduced.value }));
const filteredItems = computed(() => filterPaletteItems(allItems.value, query.value));

const groupedItems = computed(() => {
  const groups = [];
  const byName = new Map();
  filteredItems.value.forEach((item, flatIndex) => {
    let group = byName.get(item.group);
    if (!group) {
      group = { name: item.group, entries: [] };
      byName.set(item.group, group);
      groups.push(group);
    }
    group.entries.push({ item, flatIndex });
  });
  return groups;
});

watch(filteredItems, () => {
  activeIndex.value = 0;
});

watch(isOpen, async (open) => {
  setBodyScrollLock('command-palette', open);
  if (open) {
    query.value = '';
    activeIndex.value = 0;
    await nextTick();
    inputRef.value?.focus();
  }
});

async function runItem(item) {
  if (!item) return;
  if (item.type === 'route' && item.to) {
    closeCommandPalette(false);
    await router.push(item.to);
    return;
  }

  if (item.action === 'copy-email') {
    const copied = await copyTextToClipboard(SITE_META.email);
    showToast(copied ? `Copied ${SITE_META.email} to clipboard!` : `Direct email: ${SITE_META.email}`);
    closeCommandPalette(true);
    return;
  }

  if (item.action === 'toggle-motion') {
    const paused = toggleMotionPreference();
    showToast(paused ? 'Ambient motion paused' : 'Ambient motion resumed');
    closeCommandPalette(true);
  }
}

function handlePaletteKeyDown(e) {
  if (!isOpen.value) return;
  const total = filteredItems.value.length;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeCommandPalette(true);
    return;
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (total > 0) activeIndex.value = (activeIndex.value + 1) % total;
    return;
  }

  if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (total > 0) activeIndex.value = (activeIndex.value - 1 + total) % total;
    return;
  }

  if (e.key === 'Home') {
    e.preventDefault();
    activeIndex.value = 0;
    return;
  }

  if (e.key === 'End' && total > 0) {
    e.preventDefault();
    activeIndex.value = total - 1;
    return;
  }

  if (e.key === 'Enter' && total > 0) {
    e.preventDefault();
    runItem(filteredItems.value[activeIndex.value]);
  }
}

function handleGlobalShortcut(e) {
  const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
  if (isCmdK) {
    e.preventDefault();
    toggleCommandPalette();
    return;
  }
  if (isOpen.value) {
    handlePaletteKeyDown(e);
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleGlobalShortcut);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleGlobalShortcut);
  setBodyScrollLock('command-palette', false);
});

defineExpose({ openCommandPalette });
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation and actions"
      @click.self="closeCommandPalette(true)"
    >
      <div class="cmd-dialog">
        <div class="cmd-search-row">
          <svg
            class="cmd-search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            class="cmd-search-input"
            placeholder="Jump to a page, SwitchFiber case study, founder, or action..."
            aria-label="Search pages, case studies, and actions"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            type="button"
            class="cmd-esc-btn mono-tag"
            aria-label="Close command palette"
            @click="closeCommandPalette(true)"
          >
            ESC
          </button>
        </div>

        <div class="cmd-results" role="listbox" aria-label="Command palette results">
          <div v-if="groupedItems.length === 0" class="cmd-empty">
            No matches for "{{ query }}". Try "SwitchFiber", "Admin", "iOS", "Gene", or "Copy".
          </div>

          <div v-for="group in groupedItems" :key="group.name" class="cmd-group">
            <div class="cmd-group-label mono-tag">{{ group.name }}</div>
            <button
              v-for="{ item, flatIndex } in group.entries"
              :key="item.id"
              type="button"
              role="option"
              class="cmd-item"
              :class="{ 'is-selected': flatIndex === activeIndex }"
              :aria-selected="String(flatIndex === activeIndex)"
              @mouseenter="activeIndex = flatIndex"
              @click="runItem(item)"
            >
              <span class="cmd-item-text">
                <span class="cmd-item-title">{{ item.title }}</span>
                <span class="cmd-item-sub">{{ item.subtitle }}</span>
              </span>
              <span class="cmd-item-arrow mono-tag" aria-hidden="true">&crarr;</span>
            </button>
          </div>
        </div>

        <div class="cmd-footer mono-tag">
          <span>&uarr;&darr; navigate</span>
          <span>&crarr; open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>
