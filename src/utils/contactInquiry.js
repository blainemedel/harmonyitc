// Gene - Nov, 24, 2026: Pure validation, escaping, Resend email builder, and route query parsing for Contact Hub

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Escapes HTML special characters so user input is safe inside HTML emails.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates and normalizes an inquiry submission payload.
 * Returns { ok, isSpam, errors, data }.
 */
// Gene - Dec, 26, 2026: add optional timeline/projectType validation, bot-speed timing check, ref IDs, and rate limiter helper
const MIN_HUMAN_SUBMIT_MS = 1200;

export function generateInquiryReferenceId(now = new Date(), randomSuffix) {
  const date = now instanceof Date ? now : new Date(now);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const suffix =
    typeof randomSuffix === 'string' && randomSuffix.trim()
      ? randomSuffix.trim().toUpperCase().slice(0, 4)
      : Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `HITC-${y}${m}${d}-${suffix}`;
}

export function createSlidingWindowRateLimiter({ maxRequests = 5, windowMs = 10 * 60 * 1000 } = {}) {
  const buckets = new Map();

  return {
    check(key, now = Date.now()) {
      const bucketKey = String(key || 'unknown');
      const cutoff = now - windowMs;
      const existing = (buckets.get(bucketKey) || []).filter((ts) => ts > cutoff);

      if (existing.length >= maxRequests) {
        const oldestInWindow = existing[0];
        const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));
        buckets.set(bucketKey, existing);
        return { allowed: false, remaining: 0, retryAfterSec };
      }

      existing.push(now);
      buckets.set(bucketKey, existing);

      // Keep map bounded on long-lived instances
      if (buckets.size > 500) {
        for (const [k, stamps] of buckets.entries()) {
          if (!stamps.some((ts) => ts > cutoff)) {
            buckets.delete(k);
          }
        }
      }

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - existing.length),
        retryAfterSec: 0
      };
    },
    reset() {
      buckets.clear();
    }
  };
}

/*
export function validateInquiryPayload(raw, validPriorityIds = []) {
  const input = raw && typeof raw === 'object' ? raw : {};

  // Honeypot trap: bots fill hidden fields; respond silently without sending mail
  if (String(input.website || '').trim().length > 0) {
    return { ok: true, isSpam: true, errors: {}, data: null };
  }

  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim();
  const company = String(input.company || '').trim();
  const message = String(input.message || '').trim();
  const validSet = new Set(validPriorityIds);
  const priorities = Array.isArray(input.priorities)
    ? Array.from(new Set(input.priorities.filter((id) => validSet.has(id))))
    : [];

  const errors = {};

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Please enter your name (2–100 characters).';
  }
  if (!email || email.length > 200 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid work or personal email address.';
  }
  if (company.length > 120) {
    errors.company = 'Company name must be 120 characters or fewer.';
  }
  if (message.length < 10 || message.length > 3000) {
    errors.message = 'Please share a brief overview of your project (10–3000 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, isSpam: false, errors, data: null };
  }

  return {
    ok: true,
    isSpam: false,
    errors: {},
    data: { name, email, company, message, priorities }
  };
}
*/
export function validateInquiryPayload(raw, validPriorityIds = [], options = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};

  // Honeypot trap: bots fill hidden fields; respond silently without sending mail
  if (String(input.website || '').trim().length > 0) {
    return { ok: true, isSpam: true, errors: {}, data: null };
  }

  // Silent bot-speed guard when formStartedAt is passed from the browser
  if (input.formStartedAt !== undefined && input.formStartedAt !== null && input.formStartedAt !== '') {
    const startedMs = Number(input.formStartedAt);
    const nowMs = typeof options.now === 'number' ? options.now : Date.now();
    if (Number.isFinite(startedMs) && startedMs > 0) {
      const elapsed = nowMs - startedMs;
      if (elapsed >= 0 && elapsed < MIN_HUMAN_SUBMIT_MS) {
        return { ok: true, isSpam: true, errors: {}, data: null };
      }
    }
  }

  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim();
  const company = String(input.company || '').trim();
  const message = String(input.message || '').trim();
  const validSet = new Set(validPriorityIds);
  const priorities = Array.isArray(input.priorities)
    ? Array.from(new Set(input.priorities.filter((id) => validSet.has(id))))
    : [];

  const validTimelines = new Set(options.validTimelineIds || []);
  const rawTimeline = String(input.timeline || '').trim();
  const timeline = rawTimeline && (validTimelines.size === 0 || validTimelines.has(rawTimeline)) ? rawTimeline : '';

  const validTypes = new Set(options.validProjectTypeIds || []);
  const rawType = String(input.projectType || '').trim();
  const projectType = rawType && (validTypes.size === 0 || validTypes.has(rawType)) ? rawType : '';

  const errors = {};

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Please enter your name (2–100 characters).';
  }
  if (!email || email.length > 200 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid work or personal email address.';
  }
  if (company.length > 120) {
    errors.company = 'Company name must be 120 characters or fewer.';
  }
  if (message.length < 10 || message.length > 3000) {
    errors.message = 'Please share a brief overview of your project (10–3000 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, isSpam: false, errors, data: null };
  }

  return {
    ok: true,
    isSpam: false,
    errors: {},
    data: { name, email, company, message, priorities, timeline, projectType }
  };
}

// Gene - Nov, 29, 2026: Build Nodemailer-compatible contact email options with safe HTML escaping and CRLF header sanitization
// /**
//  * Builds the Resend REST API payload with safe HTML escaping.
//  */
/*
export function buildResendEmailPayload({ data, priorityList, fromEmail, toEmail }) {
  const labelById = Object.fromEntries(priorityList.map((p) => [p.id, p.briefLabel]));
  const selectedLabels = data.priorities.map((id) => labelById[id]).filter(Boolean);
  const focusSummary = selectedLabels.length > 0 ? selectedLabels.join(', ') : 'General Consultation';

  const subjectTarget = data.company || data.name;
  const subject = `HarmonyITC Inquiry from ${subjectTarget}`;

  const text = [
    'New Harmony IT Consultancy Inquiry',
    '==================================',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || 'Not specified'}`,
    `Focus Areas: ${focusSummary}`,
    '',
    'Project Notes:',
    data.message
  ].join('\n');

  const focusListHtml =
    selectedLabels.length > 0
      ? `<ul>${selectedLabels.map((label) => `<li>${escapeHtml(label)}</li>`).join('')}</ul>`
      : '<p>General Consultation</p>';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0c2d4f; line-height: 1.55;">
      <h2 style="margin: 0 0 12px;">New Inquiry &mdash; Harmony IT Consultancy</h2>
      <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Company:</strong> ${escapeHtml(data.company || 'Not specified')}</p>
      <p><strong>Focus Areas:</strong></p>
      ${focusListHtml}
      <p><strong>Project Details:</strong></p>
      <pre style="white-space: pre-wrap; font-family: inherit; background: #f4f7fb; padding: 12px; border-radius: 8px;">${escapeHtml(data.message)}</pre>
    </div>
  `.trim();

  return {
    from: fromEmail,
    to: [toEmail],
    reply_to: data.email,
    subject,
    text,
    html
  };
}
*/

/**
 * Builds Nodemailer-compatible contact email options with safe HTML escaping.
 */
// Gene - Dec, 26, 2026: include optional timeline, projectType, and referenceId in formatted contact emails
/*
export function buildContactMailOptions({ data, priorityList, fromEmail, toEmail }) {
  const labelById = Object.fromEntries(priorityList.map((p) => [p.id, p.briefLabel]));
  const selectedLabels = data.priorities.map((id) => labelById[id]).filter(Boolean);
  const focusSummary = selectedLabels.length > 0 ? selectedLabels.join(', ') : 'General Consultation';

  const subjectTarget = String(data.company || data.name).replace(/[\r\n]+/g, ' ').trim();
  const subject = `HarmonyITC Inquiry from ${subjectTarget}`;

  const text = [
    'New Harmony IT Consultancy Inquiry',
    '==================================',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || 'Not specified'}`,
    `Focus Areas: ${focusSummary}`,
    '',
    'Project Notes:',
    data.message
  ].join('\n');

  const focusListHtml =
    selectedLabels.length > 0
      ? `<ul>${selectedLabels.map((label) => `<li>${escapeHtml(label)}</li>`).join('')}</ul>`
      : '<p>General Consultation</p>';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0c2d4f; line-height: 1.55;">
      <h2 style="margin: 0 0 12px;">New Inquiry &mdash; Harmony IT Consultancy</h2>
      <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Company:</strong> ${escapeHtml(data.company || 'Not specified')}</p>
      <p><strong>Focus Areas:</strong></p>
      ${focusListHtml}
      <p><strong>Project Details:</strong></p>
      <pre style="white-space: pre-wrap; font-family: inherit; background: #f4f7fb; padding: 12px; border-radius: 8px;">${escapeHtml(data.message)}</pre>
    </div>
  `.trim();

  return {
    from: fromEmail,
    to: toEmail,
    replyTo: data.email,
    subject,
    text,
    html
  };
}
*/
export function buildContactMailOptions({
  data,
  priorityList,
  timelineList = [],
  projectTypeList = [],
  referenceId = '',
  fromEmail,
  toEmail
}) {
  const labelById = Object.fromEntries(priorityList.map((p) => [p.id, p.briefLabel]));
  const selectedLabels = data.priorities.map((id) => labelById[id]).filter(Boolean);
  const focusSummary = selectedLabels.length > 0 ? selectedLabels.join(', ') : 'General Consultation';

  const timelineById = Object.fromEntries(timelineList.map((t) => [t.id, t.label]));
  const typeById = Object.fromEntries(projectTypeList.map((t) => [t.id, t.label]));
  const timelineLabel = data.timeline ? timelineById[data.timeline] || data.timeline : '';
  const projectTypeLabel = data.projectType ? typeById[data.projectType] || data.projectType : '';

  const subjectTarget = String(data.company || data.name).replace(/[\r\n]+/g, ' ').trim();
  const cleanRef = String(referenceId || '').replace(/[\r\n]+/g, '').trim();
  const subject = cleanRef
    ? `HarmonyITC Inquiry from ${subjectTarget} [${cleanRef}]`
    : `HarmonyITC Inquiry from ${subjectTarget}`;

  const textLines = [
    'New Harmony IT Consultancy Inquiry',
    '==================================',
    ...(cleanRef ? [`Reference: ${cleanRef}`] : []),
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || 'Not specified'}`,
    ...(projectTypeLabel ? [`Project Type: ${projectTypeLabel}`] : []),
    ...(timelineLabel ? [`Timeline: ${timelineLabel}`] : []),
    `Focus Areas: ${focusSummary}`,
    '',
    'Project Notes:',
    data.message
  ];
  const text = textLines.join('\n');

  const focusListHtml =
    selectedLabels.length > 0
      ? `<ul>${selectedLabels.map((label) => `<li>${escapeHtml(label)}</li>`).join('')}</ul>`
      : '<p>General Consultation</p>';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0c2d4f; line-height: 1.55;">
      <h2 style="margin: 0 0 12px;">New Inquiry &mdash; Harmony IT Consultancy</h2>
      ${cleanRef ? `<p><strong>Reference:</strong> <code>${escapeHtml(cleanRef)}</code></p>` : ''}
      <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
      <p><strong>Company:</strong> ${escapeHtml(data.company || 'Not specified')}</p>
      ${projectTypeLabel ? `<p><strong>Project Type:</strong> ${escapeHtml(projectTypeLabel)}</p>` : ''}
      ${timelineLabel ? `<p><strong>Timeline:</strong> ${escapeHtml(timelineLabel)}</p>` : ''}
      <p><strong>Focus Areas:</strong></p>
      ${focusListHtml}
      <p><strong>Project Details:</strong></p>
      <pre style="white-space: pre-wrap; font-family: inherit; background: #f4f7fb; padding: 12px; border-radius: 8px;">${escapeHtml(data.message)}</pre>
    </div>
  `.trim();

  return {
    from: fromEmail,
    to: toEmail,
    replyTo: data.email,
    subject,
    text,
    html
  };
}

/**
 * Parses ?focus= and ?project= query params from Case Study CTAs into initial Contact form state.
 */
export function parseContactQuery(query, validPriorityIds = [], projects = []) {
  const q = query && typeof query === 'object' ? query : {};
  const validSet = new Set(validPriorityIds);

  const rawFocus = typeof q.focus === 'string' ? q.focus.trim() : '';
  // Gene - Nov, 24, 2026: Default scope selection to empty unless explicitly passed via ?focus=
  /*
  const initialPriorities = rawFocus && validSet.has(rawFocus) ? [rawFocus] : [...validPriorityIds];
  */
  const initialPriorities = rawFocus && validSet.has(rawFocus) ? [rawFocus] : [];

  const rawProjectId = typeof q.project === 'string' ? q.project.trim() : '';
  const matchedProject = rawProjectId ? projects.find((p) => p.id === rawProjectId) : null;
  const starterMessage = matchedProject
    ? `Hi Paulo, Gene, and Bry — we're interested in building a custom system similar to ${matchedProject.title}.`
    : '';

  return {
    priorities: initialPriorities,
    starterMessage,
    referencedProjectTitle: matchedProject ? matchedProject.title : ''
  };
}
