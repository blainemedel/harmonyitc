<!-- Gene - Nov, 29, 2026: Illuminated h pure-vector brand lockup and footer wordmark component -->
<script setup>
import { computed, useId } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'header',
    validator: (val) => ['header', 'footer', 'icon'].includes(val)
  },
  isHome: {
    type: Boolean,
    default: false
  }
});

const uid = useId();
const footerGradId = computed(() => `harmony-footer-grad-${uid}`);
const footerMaskGradId = computed(() => `harmony-footer-mask-grad-${uid}`);
const footerMaskId = computed(() => `harmony-footer-mask-${uid}`);
const dotFilterId = computed(() => `harmony-dot-glow-${uid}`);
</script>

<template>
  <!-- Gene - Nov, 29, 2026: Removed redundant right-hand | ITC tag and embedded witty C-in-o spark alongside Illuminated h + highlighted IT subword -->
  <!--
  <span v-if="variant === 'header'" class="brand-lockup">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 4 436 84"
      class="brand-lockup-svg"
      role="img"
      aria-label="Harmony ITC"
    >
      <g
        transform="translate(16, 12)"
        fill="none"
        stroke="#fdffff"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <circle cx="4" cy="11.5" r="4.5" fill="#ff8442" stroke="none" class="brand-i-dot" />
        <path d="M 4 21 V 60" />
        <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
        <circle cx="60" cy="42" r="14" />
        <path d="M 74 24 V 60" />
        <path d="M 91 24 V 60" />
        <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
        <path d="M 117 24 V 60" />
        <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
        <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
        <circle cx="196" cy="42" r="14" />
        <path d="M 225 24 V 60" />
        <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
        <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
        <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
      </g>
      <line x1="336" y1="30" x2="336" y2="74" stroke="rgba(180, 208, 233, 0.34)" stroke-width="1.5" />
      <g
        transform="translate(352, 39) scale(1.45)"
        fill="none"
        stroke-width="3.2"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <path d="M 4 2 V 20" stroke="#b4d0e9" />
        <path d="M 14 3.5 H 28" stroke="#ff8442" />
        <path d="M 21 3.5 V 20" stroke="#b4d0e9" />
        <path d="M 49 6.2 A 8.5 8.5 0 1 0 49 15.8" stroke="#b4d0e9" />
        <circle cx="48" cy="11" r="2.1" fill="#ff8442" stroke="none" />
      </g>
    </svg>
    <span class="brand-subword">IT CONSULTANCY</span>
  </span>
  -->
  <!--
  <span v-if="variant === 'header'" class="brand-lockup">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 4 328 84"
      class="brand-lockup-svg"
      role="img"
      aria-label="Harmony IT Consultancy"
    >
      <g
        transform="translate(16, 12)"
        fill="none"
        stroke="#fdffff"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <circle cx="4" cy="11.5" r="4.5" fill="#ff8442" stroke="none" class="brand-i-dot" />
        <path d="M 4 21 V 60" />
        <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
        <circle cx="60" cy="42" r="14" />
        <path d="M 74 24 V 60" />
        <path d="M 91 24 V 60" />
        <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
        <path d="M 117 24 V 60" />
        <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
        <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
  -->
        <!-- <circle cx="196" cy="42" r="14" /> -->
  <!--
        <path d="M 206.24 32.45 A 14 14 0 1 0 206.24 51.55" />
        <circle cx="210" cy="42" r="4.2" fill="#ff8442" stroke="none" class="brand-c-dot" />
        <path d="M 225 24 V 60" />
        <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
        <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
        <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
      </g>
    </svg>
    <span class="brand-subword"><span class="brand-subword-it">IT</span> CONSULTANCY</span>
  </span>
  -->
  <!-- Gene - Nov, 29, 2026: Illuminated full i-t-c in coral orange inside harmony (orange i stem in h, subtle t in r, orange c arc in o) -->
  <!--
  <span v-if="variant === 'header'" class="brand-lockup">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 4 328 84"
      class="brand-lockup-svg"
      role="img"
      aria-label="Harmony IT Consultancy"
    >
      <g
        transform="translate(16, 12)"
        fill="none"
        stroke="#fdffff"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
        <circle cx="60" cy="42" r="14" />
        <path d="M 74 24 V 60" />
        <path d="M 117 24 V 60" />
        <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
        <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
        <path d="M 205.73 31.93 A 14 14 0 0 1 205.73 52.07" />
        <path d="M 225 24 V 60" />
        <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
        <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
        <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
      </g>
      <g
        transform="translate(16, 12)"
        fill="none"
        stroke="#ff8442"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
        class="brand-itc-group"
      >
        <circle cx="4" cy="11.5" r="4.5" fill="#ff8442" stroke="none" />
        <path d="M 4 21 V 60" />
        <path d="M 91 16 V 60" />
        <path d="M 83 28 H 91" />
        <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
        <path d="M 205.90 32.10 A 14 14 0 1 0 205.90 51.90" />
      </g>
    </svg>
    <span class="brand-subword">IT CONSULTANCY</span>
  </span>
  -->
  <!-- Gene - Nov, 29, 2026: Moved orange t cross with dot onto h stem, restored clean white r, and restored open orange C with white dot in o -->
  <!-- Gene - Nov, 30, 2026: Added responsive 2-letter HC Signal compact monogram for small devices (<= 600px) alongside full harmony header lockup -->
  <!--
  <span v-if="variant === 'header'" class="brand-lockup">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 4 328 84"
      class="brand-lockup-svg"
      role="img"
      aria-label="Harmony IT Consultancy"
    >
      <g
        transform="translate(16, 12)"
        fill="none"
        stroke="#fdffff"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
        <circle cx="60" cy="42" r="14" />
        <path d="M 74 24 V 60" />
        <path d="M 91 24 V 60" />
        <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
        <path d="M 117 24 V 60" />
        <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
        <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
        <circle cx="210" cy="42" r="4.2" fill="#fdffff" stroke="none" />
        <path d="M 225 24 V 60" />
        <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
        <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
        <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
      </g>
      <g
        transform="translate(16, 12)"
        fill="none"
        stroke="#ff8442"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
        class="brand-itc-group"
      >
        <circle cx="4" cy="5" r="4.2" fill="#ff8442" stroke="none" />
        <path d="M 4 13 V 60" />
        <path d="M -4.5 20.5 H 12.5" stroke-width="6" />
        <path d="M 206.24 32.45 A 14 14 0 1 0 206.24 51.55" />
      </g>
    </svg>
    <span class="brand-subword">IT CONSULTANCY</span>
  </span>
  -->
  <span v-if="variant === 'header'" class="brand-lockup">
    <span class="brand-lockup-full">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 4 328 84"
        class="brand-lockup-svg"
        role="img"
        aria-label="Harmony IT Consultancy"
      >
        <g
          transform="translate(16, 12)"
          fill="none"
          stroke="#fdffff"
          stroke-width="8"
          stroke-linecap="butt"
          stroke-linejoin="round"
        >
          <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
          <circle cx="60" cy="42" r="14" />
          <path d="M 74 24 V 60" />
          <path d="M 91 24 V 60" />
          <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
          <path d="M 117 24 V 60" />
          <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
          <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
          <circle cx="210" cy="42" r="4.2" fill="#fdffff" stroke="none" />
          <path d="M 225 24 V 60" />
          <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
          <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
          <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
        </g>
        <g
          transform="translate(16, 12)"
          fill="none"
          stroke="#ff8442"
          stroke-width="8"
          stroke-linecap="butt"
          stroke-linejoin="round"
          class="brand-itc-group"
        >
          <circle cx="4" cy="5" r="4.2" fill="#ff8442" stroke="none" />
          <path d="M 4 13 V 60" />
          <path d="M -4.5 20.5 H 12.5" stroke-width="6" />
          <path d="M 206.24 32.45 A 14 14 0 1 0 206.24 51.55" />
        </g>
      </svg>
      <span class="brand-subword">IT CONSULTANCY</span>
    </span>
    <span class="brand-lockup-compact">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="10 21 80 58"
        class="brand-compact-svg"
        role="img"
        aria-label="Harmony ITC"
      >
        <rect x="33" y="24.5" width="9.5" height="51" fill="#fdffff" />
        <rect x="21.5" y="45.5" width="12.5" height="9" fill="#fdffff" />
        <g class="brand-itc-group">
          <circle cx="17.75" cy="29.25" r="4.75" fill="#ff8442" />
          <rect x="13" y="39.5" width="9.5" height="36" fill="#ff8442" />
          <path
            d="M 84.25 34.71 A 18.0 21.25 0 1 0 84.25 65.29"
            fill="none"
            stroke="#ff8442"
            stroke-width="9.5"
            stroke-linecap="butt"
          />
        </g>
        <circle cx="82.5" cy="50" r="4.75" fill="#fdffff" />
      </svg>
    </span>
  </span>

  <!-- Footer giant illuminated harmony wordmark (preserves .footer-giant-wordmark for parallax) -->
  <div v-else-if="variant === 'footer'" class="footer-giant-wordmark footer-giant-wordmark--svg">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-10 -4 318 84"
      class="footer-giant-wordmark-svg"
      aria-hidden="true"
    >
      <!-- Gene - Nov, 29, 2026: Expanded footer SVG viewBox (previously "-4 2 310 78") and gradient/mask bounds for h cross wing and raised dot -->
      <defs>
        <!-- Gene - Nov, 29, 2026: Solid gradient + group-level alpha mask eliminates overlapping stroke seams at path junctions -->
        <!--
        <linearGradient :id="footerGradId" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="76">
          <stop offset="0%" stop-color="#fdffff" />
          <stop offset="100%" :stop-color="isHome ? '#d8eeff' : '#b4d0e9'" />
        </linearGradient>
        <linearGradient :id="footerMaskGradId" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="76">
          <stop offset="0%" stop-color="#ffffff" :stop-opacity="isHome ? 1 : 0.74" />
          <stop offset="100%" stop-color="#ffffff" :stop-opacity="isHome ? 0.78 : 0.3" />
        </linearGradient>
        <mask :id="footerMaskId" maskUnits="userSpaceOnUse" x="-12" y="-4" width="330" height="90">
          <rect x="-12" y="-4" width="330" height="90" :fill="`url(#${footerMaskGradId})`" />
        </mask>
        -->
        <linearGradient :id="footerGradId" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="76">
          <stop offset="0%" stop-color="#fdffff" />
          <stop offset="100%" :stop-color="isHome ? '#d8eeff' : '#b4d0e9'" />
        </linearGradient>
        <linearGradient :id="footerMaskGradId" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="76">
          <stop offset="0%" stop-color="#ffffff" :stop-opacity="isHome ? 1 : 0.74" />
          <stop offset="100%" stop-color="#ffffff" :stop-opacity="isHome ? 0.78 : 0.3" />
        </linearGradient>
        <mask :id="footerMaskId" maskUnits="userSpaceOnUse" x="-18" y="-10" width="342" height="100">
          <rect x="-18" y="-10" width="342" height="100" :fill="`url(#${footerMaskGradId})`" />
        </mask>
        <filter :id="dotFilterId" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <!--
      <g
        fill="none"
        :stroke="`url(#${footerGradId})`"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
        :mask="`url(#${footerMaskId})`"
      >
        <circle
          cx="4"
          cy="11.5"
          r="4.5"
          fill="#ff8442"
          stroke="none"
          :filter="`url(#${dotFilterId})`"
        />
        <path d="M 4 21 V 60" />
        <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
        <circle cx="60" cy="42" r="14" />
        <path d="M 74 24 V 60" />
        <path d="M 91 24 V 60" />
        <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
        <path d="M 117 24 V 60" />
        <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
        <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
      -->
        <!-- Gene - Nov, 29, 2026: Mirrored witty C-in-o coral spark on giant footer wordmark -->
        <!-- <circle cx="196" cy="42" r="14" /> -->
      <!--
        <path d="M 206.24 32.45 A 14 14 0 1 0 206.24 51.55" />
        <circle cx="210" cy="42" r="4.2" fill="#ff8442" stroke="none" :filter="`url(#${dotFilterId})`" />
        <path d="M 225 24 V 60" />
        <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
        <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
        <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
      </g>
      -->
      <!-- Gene - Nov, 29, 2026: Mirrored orange i-t-c letters inside giant footer harmony wordmark -->
      <!--
      <g
        :mask="`url(#${footerMaskId})`"
        fill="none"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <g :stroke="`url(#${footerGradId})`">
          <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
          <circle cx="60" cy="42" r="14" />
          <path d="M 74 24 V 60" />
          <path d="M 117 24 V 60" />
          <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
          <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
          <path d="M 205.73 31.93 A 14 14 0 0 1 205.73 52.07" />
          <path d="M 225 24 V 60" />
          <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
          <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
          <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
        </g>
        <g stroke="#ff8442">
          <circle
            cx="4"
            cy="11.5"
            r="4.5"
            fill="#ff8442"
            stroke="none"
            :filter="`url(#${dotFilterId})`"
          />
          <path d="M 4 21 V 60" />
          <path d="M 91 16 V 60" />
          <path d="M 83 28 H 91" />
          <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
          <path d="M 205.90 32.10 A 14 14 0 1 0 205.90 51.90" />
        </g>
      </g>
      -->
      <!-- Gene - Nov, 29, 2026: Mirrored h cross-with-dot, clean white r, and orange C with dot on giant footer wordmark -->
      <g
        :mask="`url(#${footerMaskId})`"
        fill="none"
        stroke-width="8"
        stroke-linecap="butt"
        stroke-linejoin="round"
      >
        <g :stroke="`url(#${footerGradId})`">
          <path d="M 4 42 A 14 14 0 0 1 32 42 V 60" />
          <circle cx="60" cy="42" r="14" />
          <path d="M 74 24 V 60" />
          <path d="M 91 24 V 60" />
          <path d="M 91 42 A 14 14 0 0 1 105 28 H 108" />
          <path d="M 117 24 V 60" />
          <path d="M 117 42 A 12.5 14 0 0 1 142 42 V 60" />
          <path d="M 142 42 A 12.5 14 0 0 1 167 42 V 60" />
          <circle cx="210" cy="42" r="4.2" :fill="`url(#${footerGradId})`" stroke="none" />
          <path d="M 225 24 V 60" />
          <path d="M 225 42 A 14 14 0 0 1 253 42 V 60" />
          <path d="M 270 24 V 42 A 14 14 0 0 0 298 42" />
          <path d="M 298 24 V 58 A 14 14 0 0 1 284 72 H 276" />
        </g>
        <g stroke="#ff8442">
          <circle
            cx="4"
            cy="5"
            r="4.2"
            fill="#ff8442"
            stroke="none"
            :filter="`url(#${dotFilterId})`"
          />
          <path d="M 4 13 V 60" />
          <path d="M -4.5 20.5 H 12.5" stroke-width="6" />
          <path d="M 206.24 32.45 A 14 14 0 1 0 206.24 51.55" />
        </g>
      </g>
    </svg>
  </div>

  <!-- Gene - Nov, 30, 2026: Replaced standalone ih monogram with 2-letter HC Signal vector mark -->
  <!--
  <svg
    v-else
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    class="brand-icon-svg"
    role="img"
    aria-label="Harmony ITC Mark"
  >
    <path d="M 28 65 A 22 22 0 0 1 72 65 V 88" fill="none" stroke="#b4d0e9" stroke-width="13" stroke-linecap="butt" />
    <path d="M 28 31 V 88" fill="none" stroke="#fdffff" stroke-width="13" stroke-linecap="butt" />
    <circle cx="28" cy="17.5" r="6.8" fill="#ff8442" />
  </svg>
  -->
  <svg
    v-else
    xmlns="http://www.w3.org/2000/svg"
    viewBox="10 21 80 58"
    class="brand-icon-svg"
    role="img"
    aria-label="Harmony ITC Mark"
  >
    <rect x="33" y="24.5" width="9.5" height="51" fill="#fdffff" />
    <rect x="21.5" y="45.5" width="12.5" height="9" fill="#fdffff" />
    <g class="brand-itc-group">
      <circle cx="17.75" cy="29.25" r="4.75" fill="#ff8442" />
      <rect x="13" y="39.5" width="9.5" height="36" fill="#ff8442" />
      <path
        d="M 84.25 34.71 A 18.0 21.25 0 1 0 84.25 65.29"
        fill="none"
        stroke="#ff8442"
        stroke-width="9.5"
        stroke-linecap="butt"
      />
    </g>
    <circle cx="82.5" cy="50" r="4.75" fill="#fdffff" />
  </svg>
</template>
