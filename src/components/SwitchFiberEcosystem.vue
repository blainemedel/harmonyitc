<!-- Gene - Dec, 26, 2026: interactive connected ecosystem diagram showing how SwitchFiber web, admin, and iOS field apps work as one loop -->
<script setup>
import { ref, computed } from 'vue';
import { RouterLink } from 'vue-router';
import { SWITCHFIBER_ECOSYSTEM, PROJECTS_DATA } from '@/data/siteContent';
import { useMotionPreference } from '@/composables/useMotionPreference';

const props = defineProps({
  highlightProjectId: {
    type: String,
    default: ''
  },
  compact: {
    type: Boolean,
    default: false
  }
});

const { isReduced } = useMotionPreference();

const initialStep = computed(() => {
  if (!props.highlightProjectId) return 0;
  const idx = SWITCHFIBER_ECOSYSTEM.lifecycle.findIndex(
    (s) => s.nodeId === props.highlightProjectId
  );
  return idx >= 0 ? idx : 0;
});

const activeLifecycleIdx = ref(initialStep.value);

const activeStage = computed(
  () => SWITCHFIBER_ECOSYSTEM.lifecycle[activeLifecycleIdx.value] || SWITCHFIBER_ECOSYSTEM.lifecycle[0]
);

const activeNode = computed(() => {
  return (
    SWITCHFIBER_ECOSYSTEM.nodes.find((n) => n.id === activeStage.value.nodeId) ||
    SWITCHFIBER_ECOSYSTEM.nodes[0]
  );
});

const activeProject = computed(() =>
  PROJECTS_DATA.projects.find((p) => p.id === activeNode.value.id)
);

function selectLifecycle(idx) {
  activeLifecycleIdx.value = idx;
}

function selectNode(nodeId) {
  const matchIdx = SWITCHFIBER_ECOSYSTEM.lifecycle.findIndex((s) => s.nodeId === nodeId);
  if (matchIdx >= 0) {
    activeLifecycleIdx.value = matchIdx;
  }
}

function stepLifecycle(delta) {
  const len = SWITCHFIBER_ECOSYSTEM.lifecycle.length;
  activeLifecycleIdx.value = (activeLifecycleIdx.value + delta + len) % len;
}
</script>

<template>
  <div class="ecosystem-shell" :class="{ 'ecosystem-shell--compact': compact }">
    <div class="ecosystem-head">
      <div class="ecosystem-head-copy">
        <div class="page-eyebrow ecosystem-eyebrow">
          <span class="ed-live-dot" aria-hidden="true" />
          <span>{{ SWITCHFIBER_ECOSYSTEM.eyebrow }}</span>
        </div>
        <h3 class="ecosystem-title">
          <span>{{ SWITCHFIBER_ECOSYSTEM.headingLead }}</span>{{ ' ' }}<strong>{{ SWITCHFIBER_ECOSYSTEM.headingAccent }}</strong>
        </h3>
        <p class="ecosystem-intro">{{ SWITCHFIBER_ECOSYSTEM.intro }}</p>
      </div>

      <div class="ecosystem-stage-pills" role="tablist" aria-label="SwitchFiber Operational Loop">
        <button
          v-for="(stage, idx) in SWITCHFIBER_ECOSYSTEM.lifecycle"
          :key="stage.id"
          type="button"
          role="tab"
          class="ecosystem-stage-btn"
          :class="{ active: activeLifecycleIdx === idx }"
          :aria-selected="String(activeLifecycleIdx === idx)"
          :tabindex="activeLifecycleIdx === idx ? 0 : -1"
          @click="selectLifecycle(idx)"
          @keydown.right.prevent="stepLifecycle(1)"
          @keydown.left.prevent="stepLifecycle(-1)"
        >
          <span class="mono-tag">{{ stage.num }}</span>
          <span>{{ stage.title }}</span>
        </button>
      </div>
    </div>

    <!-- Connected Topology Grid -->
    <div class="ecosystem-topology">
      <!-- Desktop signal conduit SVG behind node cards -->
      <svg
        class="ecosystem-conduit"
        viewBox="0 0 1000 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ecoLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#b4d0e9" stop-opacity="0.45" />
            <stop offset="50%" stop-color="#ff8442" stop-opacity="0.82" />
            <stop offset="100%" stop-color="#d8eeff" stop-opacity="0.45" />
          </linearGradient>
        </defs>
        <path
          d="M 165 60 C 260 22, 340 22, 500 60 C 660 98, 740 98, 835 60"
          fill="none"
          stroke="rgba(180, 208, 233, 0.2)"
          stroke-width="2"
        />
        <path
          d="M 165 60 C 260 22, 340 22, 500 60 C 660 98, 740 98, 835 60"
          fill="none"
          stroke="url(#ecoLineGrad)"
          stroke-width="2.2"
          stroke-dasharray="8 10"
          :class="{ 'eco-pulse-path': !isReduced }"
        />
        <path
          d="M 835 76 C 680 116, 320 116, 165 76"
          fill="none"
          stroke="rgba(255, 132, 66, 0.22)"
          stroke-width="1.4"
          stroke-dasharray="4 8"
          :class="{ 'eco-return-path': !isReduced }"
        />
      </svg>

      <div class="ecosystem-nodes">
        <button
          v-for="node in SWITCHFIBER_ECOSYSTEM.nodes"
          :key="node.id"
          type="button"
          class="ecosystem-node"
          :class="{
            'is-active': activeNode.id === node.id,
            'is-current-page': highlightProjectId === node.id
          }"
          :aria-pressed="String(activeNode.id === node.id)"
          @click="selectNode(node.id)"
        >
          <div class="ecosystem-node-top">
            <span class="ecosystem-node-step mono-tag">{{ node.step }}</span>
            <span class="ecosystem-node-role">{{ node.role }}</span>
          </div>
          <div class="ecosystem-node-name">{{ node.label }}</div>
          <div class="ecosystem-node-stat mono-tag">{{ node.stat }}</div>
          <div class="ecosystem-node-next">{{ node.nextLabel }}</div>
        </button>
      </div>
    </div>

    <!-- Active Stage Telemetry Readout -->
    <div class="ecosystem-readout" role="tabpanel" aria-live="polite">
      <div class="ecosystem-readout-main">
        <div class="ecosystem-readout-kicker mono-tag">
          STAGE {{ activeStage.num }} &middot; {{ activeStage.title.toUpperCase() }} &middot; {{ activeNode.host }}
        </div>
        <p class="ecosystem-readout-detail">{{ activeStage.detail }}</p>
        <div class="ecosystem-readout-stack mono-tag">{{ activeNode.stack }}</div>
      </div>

      <div class="ecosystem-readout-actions">
        <RouterLink
          v-if="activeProject"
          :to="`/projects/${activeProject.id}`"
          class="editorial-pill-action"
        >
          <span>Full Case Study</span>
          <span aria-hidden="true">&rarr;</span>
        </RouterLink>
        <a
          v-if="activeProject?.liveUrl"
          :href="activeProject.liveUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="editorial-text-link"
        >
          <span>{{ activeProject.liveActionLabel }}</span>
          <span aria-hidden="true">&#8599;</span>
        </a>
      </div>
    </div>
  </div>
</template>
