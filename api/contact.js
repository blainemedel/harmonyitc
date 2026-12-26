// Gene - Nov, 24, 2026: Vercel Function handling Contact Hub inquiry submissions via Resend + Custom Metrics
// Gene - Nov, 29, 2026: Switch /api/contact email transport from Resend to free Gmail SMTP via Nodemailer
// Gene - Dec, 26, 2026: add content-type check, 32 KB body cap, IP rate limiter, no-store headers, and inquiry ref IDs
import nodemailer from 'nodemailer';
import { metric } from '@vercel/functions';
import { CONTACT_DATA, SITE_META } from '../src/data/siteContent.js';
/*
import { validateInquiryPayload, buildResendEmailPayload } from '../src/utils/contactInquiry.js';
import { validateInquiryPayload, buildContactMailOptions } from '../src/utils/contactInquiry.js';
*/
import {
  validateInquiryPayload,
  buildContactMailOptions,
  generateInquiryReferenceId,
  createSlidingWindowRateLimiter
} from '../src/utils/contactInquiry.js';

const MAX_BODY_BYTES = 32 * 1024;
const NO_STORE_HEADERS = Object.freeze({ 'Cache-Control': 'no-store' });
const contactRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: 5,
  windowMs: 10 * 60 * 1000
});

export function resetContactRateLimiter() {
  contactRateLimiter.reset();
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: { ...NO_STORE_HEADERS, ...extraHeaders }
  });
}

function extractClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim() || 'unknown';
  }
  return (request.headers.get('x-real-ip') || 'unknown').trim();
}

export function GET() {
  return jsonResponse(
    { ok: false, error: 'Method not allowed. Use POST.' },
    405,
    { Allow: 'POST, OPTIONS' }
  );
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: { ...NO_STORE_HEADERS, Allow: 'POST, OPTIONS' }
  });
}

export async function POST(request) {
  const validPriorityIds = CONTACT_DATA.briefBuilder.priorities.map((p) => p.id);
  const validTimelineIds = (CONTACT_DATA.briefBuilder.timelines || []).map((t) => t.id);
  const validProjectTypeIds = (CONTACT_DATA.briefBuilder.projectTypes || []).map((t) => t.id);

  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    metric('contact.submissions', 1, { outcome: 'unsupported_media_type' });
    return jsonResponse({ ok: false, error: 'Content-Type must be application/json.' }, 415);
  }

  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    metric('contact.submissions', 1, { outcome: 'payload_too_large' });
    return jsonResponse({ ok: false, error: 'Inquiry payload is too large.' }, 413);
  }

  let rawText;
  try {
    rawText = await request.text();
  } catch (_) {
    metric('contact.submissions', 1, { outcome: 'invalid_json' });
    return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    metric('contact.submissions', 1, { outcome: 'payload_too_large' });
    return jsonResponse({ ok: false, error: 'Inquiry payload is too large.' }, 413);
  }

  let rawBody;
  try {
    rawBody = JSON.parse(rawText);
  } catch (_) {
    metric('contact.submissions', 1, { outcome: 'invalid_json' });
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const validation = validateInquiryPayload(rawBody, validPriorityIds, {
    validTimelineIds,
    validProjectTypeIds
  });

  if (validation.isSpam) {
    metric('contact.submissions', 1, { outcome: 'honeypot' });
    return jsonResponse({ ok: true, delivered: true });
  }

  if (!validation.ok) {
    metric('contact.submissions', 1, { outcome: 'validation_error' });
    return jsonResponse(
      {
        ok: false,
        error: 'Please review the highlighted fields.',
        fieldErrors: validation.errors
      },
      400
    );
  }

  const clientIp = extractClientIp(request);
  const limit = contactRateLimiter.check(clientIp);
  if (!limit.allowed) {
    metric('contact.submissions', 1, { outcome: 'rate_limited' });
    return jsonResponse(
      {
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many inquiries from this connection. Please wait a few minutes or email us directly.'
      },
      429,
      { 'Retry-After': String(limit.retryAfterSec) }
    );
  }

  // Gene - Nov, 24, 2026: Trim Resend env vars and log missing key names (never values) for Vercel diagnostics
  /*
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;
  const toEmail = process.env.CONTACT_TO_EMAIL || SITE_META.email;

  if (!apiKey || !fromEmail) {
    metric('contact.submissions', 1, { outcome: 'not_configured' });
    return Response.json(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Direct email delivery is not configured yet.'
      },
      { status: 503 }
    );
  }
  */
  /*
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromEmail = (process.env.CONTACT_FROM_EMAIL || '').trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL || '').trim() || SITE_META.email;

  if (!apiKey || !fromEmail) {
    const missingKeys = [
      !apiKey && 'RESEND_API_KEY',
      !fromEmail && 'CONTACT_FROM_EMAIL'
    ].filter(Boolean);
    console.warn('Contact endpoint missing env vars:', missingKeys.join(', '));
    metric('contact.submissions', 1, { outcome: 'not_configured' });
    return Response.json(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Direct email delivery is not configured yet.'
      },
      { status: 503 }
    );
  }

  const emailPayload = buildResendEmailPayload({
    data: validation.data,
    priorityList: CONTACT_DATA.briefBuilder.priorities,
    fromEmail,
    toEmail
  });

  const startedAt = performance.now();

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    });

    const durationMs = Math.round(performance.now() - startedAt);

    if (!resendRes.ok) {
      const errDetail = await resendRes.text().catch(() => '');
      console.error('Resend API error:', resendRes.status, errDetail);
      metric('contact.resend_duration_ms', durationMs, { outcome: 'error' });
      metric('contact.submissions', 1, { outcome: 'upstream_error' });
      return Response.json(
        {
          ok: false,
          code: 'UPSTREAM_ERROR',
          error: 'Email service temporarily unavailable.'
        },
        { status: 502 }
      );
    }

    metric('contact.resend_duration_ms', durationMs, { outcome: 'success' });
    metric('contact.submissions', 1, { outcome: 'success' });
    return Response.json({ ok: true, delivered: true });
  } catch (error) {
    const durationMs = Math.round(performance.now() - startedAt);
    console.error('Contact handler error:', error);
    metric('contact.resend_duration_ms', durationMs, { outcome: 'error' });
    metric('contact.submissions', 1, { outcome: 'error' });
    return Response.json(
      {
        ok: false,
        code: 'SERVER_ERROR',
        error: 'Unable to send inquiry right now.'
      },
      { status: 500 }
    );
  }
  */

  // Gene - Nov, 29, 2026: Send Contact Hub inquiries via free Gmail SMTP (Nodemailer) + Custom Metrics
  const gmailUser = (process.env.GMAIL_USER || '').trim();
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  const fromName =
    (process.env.CONTACT_FROM_NAME || 'HarmonyITC Website').replace(/[\r\n"<>]+/g, '').trim() ||
    'HarmonyITC Website';
  const toEmail = (process.env.CONTACT_TO_EMAIL || '').trim() || SITE_META.email;

  if (!gmailUser || !gmailAppPassword) {
    const missingKeys = [
      !gmailUser && 'GMAIL_USER',
      !gmailAppPassword && 'GMAIL_APP_PASSWORD'
    ].filter(Boolean);
    console.warn('Contact endpoint missing env vars:', missingKeys.join(', '));
    metric('contact.submissions', 1, { outcome: 'not_configured' });
    return jsonResponse(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'Direct email delivery is not configured yet.'
      },
      503
    );
  }

  const referenceId = generateInquiryReferenceId();
  const mailOptions = buildContactMailOptions({
    data: validation.data,
    priorityList: CONTACT_DATA.briefBuilder.priorities,
    timelineList: CONTACT_DATA.briefBuilder.timelines || [],
    projectTypeList: CONTACT_DATA.briefBuilder.projectTypes || [],
    referenceId,
    fromEmail: `"${fromName}" <${gmailUser}>`,
    toEmail
  });

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  const startedAt = performance.now();

  try {
    await transporter.sendMail(mailOptions);
    const durationMs = Math.round(performance.now() - startedAt);
    metric('contact.smtp_duration_ms', durationMs, { outcome: 'success' });
    metric('contact.submissions', 1, { outcome: 'success' });
    return jsonResponse({ ok: true, delivered: true, referenceId });
  } catch (error) {
    const durationMs = Math.round(performance.now() - startedAt);
    console.error('Gmail SMTP error:', {
      code: error?.code,
      responseCode: error?.responseCode,
      message: error?.message
    });
    metric('contact.smtp_duration_ms', durationMs, { outcome: 'error' });
    metric('contact.submissions', 1, { outcome: 'upstream_error' });
    return jsonResponse(
      {
        ok: false,
        code: 'UPSTREAM_ERROR',
        error: 'Email service temporarily unavailable.'
      },
      502
    );
  } finally {
    transporter.close();
  }
}
