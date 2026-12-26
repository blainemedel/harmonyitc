<!-- Gene - Nov, 24, 2026: Open architectural Contact split with direct copyable email, unselected optional scope pills, hairline inputs, and /api/contact delivery -->
<!-- Gene - Dec, 26, 2026: add timeline/type pills, session draft persistence, live validation, brief preview, ref ID confirmation, and live PHT studio clock -->
<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import { CONTACT_DATA, ABOUT_DATA, PROJECTS_DATA, SITE_META } from '@/data/siteContent';
import { buildClipboardBrief, buildInquiryFallbackMailto } from '@/utils/briefBuilder';
import { validateInquiryPayload, parseContactQuery } from '@/utils/contactInquiry';
import { useClipboard } from '@/composables/useClipboard';
import { useParallaxMotion } from '@/composables/useParallaxMotion';
import { useCardTilt } from '@/composables/useCardTilt';

const DRAFT_STORAGE_KEY = 'harmonyitc:contact-draft-v1';

const route = useRoute();
const viewRef = ref(null);
useParallaxMotion(viewRef);
useCardTilt(viewRef);

const { copyTextToClipboard, showToast } = useClipboard();

const priorityItems = CONTACT_DATA.briefBuilder.priorities;
const timelineItems = CONTACT_DATA.briefBuilder.timelines || [];
const projectTypeItems = CONTACT_DATA.briefBuilder.projectTypes || [];

const validPriorityIds = priorityItems.map((p) => p.id);
const validTimelineIds = timelineItems.map((t) => t.id);
const validProjectTypeIds = projectTypeItems.map((t) => t.id);

// Gene - Nov, 24, 2026: Initialize scope pills unselected unless ?focus= is explicitly passed
/* const selectedPriorities = ref([...validPriorityIds]); */
const selectedPriorities = ref([]);
const selectedTimeline = ref('');
const selectedProjectType = ref('');
const referencedProjectTitle = ref('');

const form = reactive({
  name: '',
  email: '',
  company: '',
  message: '',
  website: ''
});

const fieldErrors = ref({});
const submitState = ref('idle'); // 'idle' | 'submitting' | 'sent' | 'fallback' | 'error'
const serverMessage = ref('');
const submittedRefId = ref('');
const submittedSnapshot = ref('');
const showBriefPreview = ref(false);
const draftRestored = ref(false);
const emailCopiedBadge = ref(false);
const formStartedAt = ref(Date.now());
const studioTimeText = ref('');
const studioIsOpen = ref(false);

let emailBadgeTimer = null;
let clockTimer = null;

function updateStudioClock() {
  try {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(now);
    studioTimeText.value = `${formatted} PHT`;

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      weekday: 'short',
      hour: 'numeric',
      hour12: false
    }).formatToParts(now);
    const day = parts.find((p) => p.type === 'weekday')?.value || '';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
    const isWeekday = !['Sat', 'Sun'].includes(day);
    studioIsOpen.value = isWeekday && hour >= 9 && hour < 18;
  } catch (_) {
    studioTimeText.value = 'UTC+8 (PHT)';
    studioIsOpen.value = true;
  }
}

function loadDraftFromSession() {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;
    if (saved.name) form.name = String(saved.name);
    if (saved.email) form.email = String(saved.email);
    if (saved.company) form.company = String(saved.company);
    if (saved.message && !form.message.trim()) form.message = String(saved.message);
    if (Array.isArray(saved.priorities) && selectedPriorities.value.length === 0) {
      selectedPriorities.value = saved.priorities.filter((id) => validPriorityIds.includes(id));
    }
    if (saved.timeline && validTimelineIds.includes(saved.timeline)) {
      selectedTimeline.value = saved.timeline;
    }
    if (saved.projectType && validProjectTypeIds.includes(saved.projectType)) {
      selectedProjectType.value = saved.projectType;
    }
    draftRestored.value = Boolean(
      form.name || form.email || form.company || form.message || selectedPriorities.value.length
    );
  } catch (_) {
    // Ignore storage errors
  }
}

function saveDraftToSession() {
  try {
    const hasContent =
      form.name.trim() ||
      form.email.trim() ||
      form.company.trim() ||
      form.message.trim() ||
      selectedPriorities.value.length > 0 ||
      selectedTimeline.value ||
      selectedProjectType.value;

    if (!hasContent) {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      return;
    }

    window.sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        name: form.name,
        email: form.email,
        company: form.company,
        message: form.message,
        priorities: selectedPriorities.value,
        timeline: selectedTimeline.value,
        projectType: selectedProjectType.value
      })
    );
  } catch (_) {
    // Ignore storage errors
  }
}

function clearDraft() {
  form.name = '';
  form.email = '';
  form.company = '';
  form.message = '';
  selectedPriorities.value = [];
  selectedTimeline.value = '';
  selectedProjectType.value = '';
  fieldErrors.value = {};
  draftRestored.value = false;
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (_) {
    // Ignore storage errors
  }
  showToast('Contact draft cleared');
}

watch(
  () => [route.query.focus, route.query.project],
  () => {
    const parsed = parseContactQuery(route.query, validPriorityIds, PROJECTS_DATA.projects);
    if (parsed.priorities.length > 0) {
      selectedPriorities.value = parsed.priorities;
    }
    referencedProjectTitle.value = parsed.referencedProjectTitle;
    if (parsed.starterMessage && !form.message.trim()) {
      form.message = parsed.starterMessage;
    }
  },
  { immediate: true }
);

watch(
  () => [
    form.name,
    form.email,
    form.company,
    form.message,
    selectedPriorities.value,
    selectedTimeline.value,
    selectedProjectType.value
  ],
  () => {
    if (submitState.value !== 'sent') {
      saveDraftToSession();
    }
  },
  { deep: true }
);

function isSelected(id) {
  return selectedPriorities.value.includes(id);
}

function togglePriority(id) {
  if (isSelected(id)) {
    selectedPriorities.value = selectedPriorities.value.filter((item) => item !== id);
  } else {
    selectedPriorities.value = [...selectedPriorities.value, id];
  }
}

function toggleTimeline(id) {
  selectedTimeline.value = selectedTimeline.value === id ? '' : id;
}

function toggleProjectType(id) {
  selectedProjectType.value = selectedProjectType.value === id ? '' : id;
}

const activeTimelineLabel = computed(
  () => timelineItems.find((t) => t.id === selectedTimeline.value)?.label || ''
);

const activeProjectTypeLabel = computed(
  () => projectTypeItems.find((t) => t.id === selectedProjectType.value)?.label || ''
);

const hasAnyDraftInput = computed(() =>
  Boolean(
    form.name.trim() ||
      form.email.trim() ||
      form.company.trim() ||
      form.message.trim() ||
      selectedPriorities.value.length > 0 ||
      selectedTimeline.value ||
      selectedProjectType.value
  )
);

const messageCharCount = computed(() => form.message.trim().length);

const liveBriefText = computed(() => {
  const base = buildClipboardBrief(selectedPriorities.value, priorityItems, SITE_META.email, {
    timelineLabel: activeTimelineLabel.value,
    projectTypeLabel: activeProjectTypeLabel.value
  });
  const details = form.message.trim() ? `\n\nProject Details:\n${form.message.trim()}` : '';
  const sender =
    form.name.trim() || form.company.trim()
      ? `\n\nFrom: ${[form.name.trim(), form.company.trim()].filter(Boolean).join(' · ')}`
      : '';
  return `${base}${sender}${details}`;
});

const fallbackMailtoHref = computed(() =>
  buildInquiryFallbackMailto(
    {
      name: form.name,
      email: form.email,
      company: form.company,
      message: form.message,
      priorities: selectedPriorities.value,
      timelineLabel: activeTimelineLabel.value,
      projectTypeLabel: activeProjectTypeLabel.value
    },
    priorityItems,
    SITE_META.email
  )
);

const directInquiryHref = `mailto:${SITE_META.email}?subject=${encodeURIComponent(
  CONTACT_DATA.directBox.inquirySubject
)}`;

function validateSingleField(fieldName) {
  const check = validateInquiryPayload(
    {
      name: form.name,
      email: form.email,
      company: form.company,
      message: form.message,
      priorities: selectedPriorities.value,
      timeline: selectedTimeline.value,
      projectType: selectedProjectType.value
    },
    validPriorityIds,
    { validTimelineIds, validProjectTypeIds }
  );

  const next = { ...fieldErrors.value };
  if (check.errors[fieldName]) {
    next[fieldName] = check.errors[fieldName];
  } else {
    delete next[fieldName];
  }
  fieldErrors.value = next;
}

function clearFieldErrorIfValid(fieldName) {
  if (!fieldErrors.value[fieldName]) return;
  validateSingleField(fieldName);
}

async function handleCopyBrief(customText) {
  const textToCopy = typeof customText === 'string' && customText ? customText : liveBriefText.value;
  const copied = await copyTextToClipboard(textToCopy);
  showToast(
    copied ? 'Project brief copied to clipboard!' : `Brief prepared — email ${SITE_META.email}`
  );
}

async function handleCopyEmail() {
  const copied = await copyTextToClipboard(SITE_META.email);
  emailCopiedBadge.value = true;
  clearTimeout(emailBadgeTimer);
  emailBadgeTimer = setTimeout(() => {
    emailCopiedBadge.value = false;
  }, 2500);
  showToast(copied ? `Copied ${SITE_META.email} to clipboard!` : `Direct email: ${SITE_META.email}`);
}

async function handleSubmit() {
  fieldErrors.value = {};
  serverMessage.value = '';

  const payload = {
    name: form.name,
    email: form.email,
    company: form.company,
    message: form.message,
    priorities: selectedPriorities.value,
    timeline: selectedTimeline.value,
    projectType: selectedProjectType.value,
    website: form.website,
    formStartedAt: formStartedAt.value
  };

  const clientCheck = validateInquiryPayload(payload, validPriorityIds, {
    validTimelineIds,
    validProjectTypeIds
  });
  if (clientCheck.isSpam) {
    submitState.value = 'sent';
    return;
  }
  if (!clientCheck.ok) {
    fieldErrors.value = clientCheck.errors;
    return;
  }

  submitState.value = 'submitting';
  const snapshot = liveBriefText.value;

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.ok) {
      submittedRefId.value = data.referenceId || '';
      submittedSnapshot.value = submittedRefId.value
        ? `Reference: ${submittedRefId.value}\n\n${snapshot}`
        : snapshot;
      submitState.value = 'sent';
      try {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (_) {
        // Ignore storage errors
      }
      return;
    }

    if (res.status === 400 && data.fieldErrors) {
      fieldErrors.value = data.fieldErrors;
      submitState.value = 'error';
      serverMessage.value = data.error || 'Please review the highlighted fields.';
      return;
    }

    if (res.status === 429) {
      submitState.value = 'fallback';
      serverMessage.value =
        data.error ||
        'Too many recent inquiries from this connection. You can email your prefilled brief directly below.';
      return;
    }

    submitState.value = 'fallback';
    serverMessage.value =
      data.error ||
      'Direct web delivery is temporarily unavailable. You can send your filled brief in one click below.';
  } catch (_) {
    submitState.value = 'fallback';
    serverMessage.value =
      'Could not reach the inquiry service. You can open your mail app or copy your prefilled brief below.';
  }
}

function resetInquiryForm() {
  form.name = '';
  form.email = '';
  form.company = '';
  form.message = '';
  form.website = '';
  selectedPriorities.value = [];
  selectedTimeline.value = '';
  selectedProjectType.value = '';
  fieldErrors.value = {};
  serverMessage.value = '';
  submittedRefId.value = '';
  submittedSnapshot.value = '';
  draftRestored.value = false;
  formStartedAt.value = Date.now();
  submitState.value = 'idle';
}

onMounted(() => {
  loadDraftFromSession();
  updateStudioClock();
  clockTimer = setInterval(updateStudioClock, 60000);
});

onBeforeUnmount(() => {
  clearTimeout(emailBadgeTimer);
  clearInterval(clockTimer);
});
</script>

<template>
  <div ref="viewRef">
    <!-- Gene - Nov, 24, 2026: Replaced boxed Contact Hub & multi-button sidebar with open architectural 2-column Contact split -->
    <section class="contact-editorial-section">
      <div class="section-inner">
        <div class="contact-editorial-grid">
          <!-- Left: Editorial Prompt, Direct Email, Live PHT Clock & Founders Roster -->
          <div class="contact-editorial-left">
            <div class="page-eyebrow">{{ CONTACT_DATA.hero.eyebrow }}</div>
            <h1 class="editorial-page-title contact-editorial-title">
              <span class="reveal-mask">
                <span class="reveal-mask-inner" style="--mask-delay: 0ms;">{{ CONTACT_DATA.hero.titleStart }}</span>
              </span>
              <span class="reveal-mask">
                <span class="reveal-mask-inner" style="--mask-delay: 55ms;">
                  <strong>{{ CONTACT_DATA.hero.titleAccent }}</strong>{{ ' ' }}<span class="ink-dark">{{ CONTACT_DATA.hero.titleEnd }}</span>
                </span>
              </span>
            </h1>

            <div class="ed-line-draw contact-left-rule" aria-hidden="true" />

            <div class="contact-direct-block">
              <div class="contact-direct-label mono-tag">{{ CONTACT_DATA.directBox.label }}</div>
              <div class="contact-email-row">
                <a :href="directInquiryHref" class="contact-email-display">
                  {{ CONTACT_DATA.directBox.email }}
                </a>
                <button
                  type="button"
                  class="contact-copy-chip mono-tag"
                  aria-label="Copy official email to clipboard"
                  @click="handleCopyEmail"
                >
                  <span>{{ emailCopiedBadge ? 'Copied' : 'Copy' }}</span>
                </button>
              </div>
              <p class="contact-direct-status">
                <span class="ed-live-dot" aria-hidden="true" />
                <span>{{ CONTACT_DATA.directNote }}</span>
              </p>

              <!-- Live Manila / Rizal studio availability readout -->
              <div class="contact-studio-card">
                <div class="contact-studio-row">
                  <span class="contact-studio-label mono-tag">{{ CONTACT_DATA.studioLocation }}</span>
                  <span class="contact-studio-time mono-tag" :class="{ 'is-open': studioIsOpen }">
                    {{ studioTimeText }} &middot; {{ studioIsOpen ? 'Studio Hours' : 'Async Reply' }}
                  </span>
                </div>
                <div class="contact-founders-strip">
                  <div v-for="founder in ABOUT_DATA.team.founders" :key="founder.id" class="contact-founder-pill">
                    <span class="contact-founder-name">{{ founder.name.split(' ')[0] }}</span>
                    <span class="contact-founder-role mono-tag">{{ founder.role.split('·')[1]?.trim() || founder.role }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Frameless Hairline Inquiry Studio -->
          <div class="contact-editorial-right">
            <!-- Gene - Nov, 29, 2026: Added semantic h2 landmark for the Contact inquiry form -->
            <h2 class="sr-only">Project Inquiry Form</h2>
            <div v-if="referencedProjectTitle" class="referenced-project-note">
              Inspired by: <strong>{{ referencedProjectTitle }}</strong>
            </div>

            <div v-if="submitState === 'sent'" class="form-success-card" role="status" aria-live="polite">
              <div class="page-eyebrow">Inquiry Received</div>
              <h2 class="form-success-title">Thanks — Paulo, Gene &amp; Bry will follow up shortly.</h2>
              <p v-if="submittedRefId" class="form-ref-chip mono-tag">
                Ref: {{ submittedRefId }}
              </p>
              <p class="form-success-body">
                We typically reply within 24 hours on business days ({{ SITE_META.email }}).
              </p>
              <div class="action-row">
                <button
                  v-if="submittedSnapshot"
                  type="button"
                  class="cta-pill-btn"
                  @click="handleCopyBrief(submittedSnapshot)"
                >
                  <span>Copy Submitted Summary</span>
                </button>
                <button type="button" class="btn-outline-teal" @click="resetInquiryForm">
                  <span>Send Another Inquiry</span>
                </button>
              </div>
            </div>

            <form v-else class="contact-hairline-form" novalidate @submit.prevent="handleSubmit">
              <div v-if="draftRestored || hasAnyDraftInput" class="contact-draft-bar mono-tag">
                <span>{{ draftRestored ? 'Draft restored from this session' : 'Draft auto-saved locally' }}</span>
                <button type="button" class="contact-draft-clear" @click="clearDraft">Clear draft</button>
              </div>

              <div class="scope-group-block">
                <div class="form-label">
                  Scope <span class="form-optional">(Optional)</span>
                </div>
                <div class="scope-pill-group" role="group" aria-label="Project Scope">
                  <button
                    v-for="item in priorityItems"
                    :key="item.id"
                    type="button"
                    class="scope-pill"
                    :class="{ selected: isSelected(item.id) }"
                    :aria-pressed="String(isSelected(item.id))"
                    @click="togglePriority(item.id)"
                  >
                    {{ item.title }}
                  </button>
                </div>
              </div>

              <div class="contact-meta-selectors">
                <div class="scope-group-block">
                  <div class="form-label">
                    Project Type <span class="form-optional">(Optional)</span>
                  </div>
                  <div class="scope-pill-group" role="group" aria-label="Project Type">
                    <button
                      v-for="item in projectTypeItems"
                      :key="item.id"
                      type="button"
                      class="scope-pill scope-pill--compact"
                      :class="{ selected: selectedProjectType === item.id }"
                      :aria-pressed="String(selectedProjectType === item.id)"
                      @click="toggleProjectType(item.id)"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>

                <div class="scope-group-block">
                  <div class="form-label">
                    Timeline <span class="form-optional">(Optional)</span>
                  </div>
                  <div class="scope-pill-group" role="group" aria-label="Target Timeline">
                    <button
                      v-for="item in timelineItems"
                      :key="item.id"
                      type="button"
                      class="scope-pill scope-pill--compact"
                      :class="{ selected: selectedTimeline === item.id }"
                      :aria-pressed="String(selectedTimeline === item.id)"
                      @click="toggleTimeline(item.id)"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- Honeypot field for spam bots -->
              <div class="sr-only" aria-hidden="true">
                <label for="contact-website">Website</label>
                <input
                  id="contact-website"
                  v-model="form.website"
                  type="text"
                  tabindex="-1"
                  autocomplete="off"
                />
              </div>

              <div class="form-grid-2">
                <div class="form-field">
                  <label class="form-label" for="contact-name">Your Name</label>
                  <input
                    id="contact-name"
                    v-model="form.name"
                    type="text"
                    class="form-input-hairline"
                    :class="{ 'is-invalid': fieldErrors.name }"
                    placeholder="Alex Rivera"
                    required
                    autocomplete="name"
                    :aria-invalid="Boolean(fieldErrors.name)"
                    :aria-describedby="fieldErrors.name ? 'contact-name-error' : undefined"
                    @blur="validateSingleField('name')"
                    @input="clearFieldErrorIfValid('name')"
                  />
                  <span v-if="fieldErrors.name" id="contact-name-error" class="form-error">
                    {{ fieldErrors.name }}
                  </span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="contact-email">Email Address</label>
                  <input
                    id="contact-email"
                    v-model="form.email"
                    type="email"
                    class="form-input-hairline"
                    :class="{ 'is-invalid': fieldErrors.email }"
                    placeholder="you@company.com"
                    required
                    autocomplete="email"
                    :aria-invalid="Boolean(fieldErrors.email)"
                    :aria-describedby="fieldErrors.email ? 'contact-email-error' : undefined"
                    @blur="validateSingleField('email')"
                    @input="clearFieldErrorIfValid('email')"
                  />
                  <span v-if="fieldErrors.email" id="contact-email-error" class="form-error">
                    {{ fieldErrors.email }}
                  </span>
                </div>
              </div>

              <div class="form-field">
                <label class="form-label" for="contact-company">
                  Company / Organization <span class="form-optional">(Optional)</span>
                </label>
                <input
                  id="contact-company"
                  v-model="form.company"
                  type="text"
                  class="form-input-hairline"
                  :class="{ 'is-invalid': fieldErrors.company }"
                  placeholder="Your business name"
                  autocomplete="organization"
                  :aria-invalid="Boolean(fieldErrors.company)"
                  :aria-describedby="fieldErrors.company ? 'contact-company-error' : undefined"
                  @blur="validateSingleField('company')"
                  @input="clearFieldErrorIfValid('company')"
                />
                <span v-if="fieldErrors.company" id="contact-company-error" class="form-error">
                  {{ fieldErrors.company }}
                </span>
              </div>

              <div class="form-field">
                <div class="form-label-row">
                  <label class="form-label" for="contact-message">Project Details</label>
                  <span class="form-char-count mono-tag" :class="{ 'is-over': messageCharCount > 3000 }">
                    {{ messageCharCount }} / 3000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  v-model="form.message"
                  rows="4"
                  class="form-textarea-hairline"
                  :class="{ 'is-invalid': fieldErrors.message }"
                  placeholder="What are you looking to build or streamline?"
                  required
                  :aria-invalid="Boolean(fieldErrors.message)"
                  :aria-describedby="fieldErrors.message ? 'contact-message-error' : undefined"
                  @blur="validateSingleField('message')"
                  @input="clearFieldErrorIfValid('message')"
                />
                <span v-if="fieldErrors.message" id="contact-message-error" class="form-error">
                  {{ fieldErrors.message }}
                </span>
              </div>

              <!-- Collapsible Live Brief Preview -->
              <div class="brief-preview-box">
                <div class="brief-preview-bar">
                  <button
                    type="button"
                    class="brief-preview-toggle mono-tag"
                    :aria-expanded="String(showBriefPreview)"
                    @click="showBriefPreview = !showBriefPreview"
                  >
                    <span>{{ showBriefPreview ? 'Hide Brief Preview' : 'Preview Formatted Brief' }}</span>
                    <span aria-hidden="true">{{ showBriefPreview ? '−' : '+' }}</span>
                  </button>
                  <button
                    type="button"
                    class="brief-copy-inline mono-tag"
                    @click="handleCopyBrief()"
                  >
                    Copy Brief
                  </button>
                </div>
                <pre v-if="showBriefPreview" class="brief-preview-pre mono-tag">{{ liveBriefText }}</pre>
              </div>

              <div v-if="submitState === 'error'" class="form-alert form-alert--error" role="alert">
                {{ serverMessage }}
              </div>

              <div v-if="submitState === 'fallback'" class="form-alert form-alert--fallback" role="status">
                <p>{{ serverMessage }}</p>
                <div class="action-row" style="margin-top: 0.85rem;">
                  <a :href="fallbackMailtoHref" class="cta-pill-btn">
                    <span>Open Prefilled Email</span>
                    <span class="cta-arrow-pocket" aria-hidden="true">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </a>
                  <button type="button" class="btn-outline-teal" @click="handleCopyBrief()">
                    <span>Copy Brief</span>
                  </button>
                </div>
              </div>

              <div class="contact-submit-row">
                <button
                  type="submit"
                  class="cta-pill-btn cta-lg"
                  data-magnetic
                  :disabled="submitState === 'submitting'"
                >
                  <span>{{ submitState === 'submitting' ? 'Sending...' : 'Send Inquiry' }}</span>
                  <span class="cta-arrow-pocket" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
