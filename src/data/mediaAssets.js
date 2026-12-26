// Gene - Nov, 23, 2026: Vite-bundled static image assets mapped by key for Vue components
// Gene - Nov, 29, 2026: Added Illuminated h vector SVG exports (logoSvg, iconSvg) alongside PNG social/favicon assets
// Gene - Dec, 26, 2026: drop unused PNG logo imports from the JS bundle and add WebP maps alongside fallback images
/*
import harmonyLogo from '@/assets/harmony-logo.png';
import harmonyIcon from '@/assets/harmony-icon.png';
import harmonyLogoSvg from '@/assets/harmony-logo.svg';
import harmonyIconSvg from '@/assets/harmony-icon.svg';
import pauloPhoto from '@/assets/founders/paulo.jpg';
import genePhoto from '@/assets/founders/gene.jpg';
import bryPhoto from '@/assets/founders/bry.jpg';
import switchfiberAdmin from '@/assets/projects/switchfiber-admin.png';
import switchfiberSubscriber from '@/assets/projects/switchfiber-subscriber.png';
import switchfiberMobile from '@/assets/projects/switchfiber-mobile.png';

export const BRAND_ASSETS = {
  logo: harmonyLogo,
  icon: harmonyIcon,
  logoSvg: harmonyLogoSvg,
  iconSvg: harmonyIconSvg
};

export const FOUNDER_PHOTOS = {
  paulo: pauloPhoto,
  gene: genePhoto,
  bry: bryPhoto
};

export const PROJECT_THUMBNAILS = {
  'switchfiber-admin': switchfiberAdmin,
  'switchfiber-subscriber': switchfiberSubscriber,
  'switchfiber-mobile': switchfiberMobile
};
*/
import harmonyLogoSvg from '@/assets/harmony-logo.svg';
import harmonyIconSvg from '@/assets/harmony-icon.svg';
import pauloPhoto from '@/assets/founders/paulo.jpg';
import pauloWebp from '@/assets/founders/paulo.webp';
import genePhoto from '@/assets/founders/gene.jpg';
import geneWebp from '@/assets/founders/gene.webp';
import bryPhoto from '@/assets/founders/bry.jpg';
import bryWebp from '@/assets/founders/bry.webp';
import switchfiberAdmin from '@/assets/projects/switchfiber-admin.png';
import switchfiberAdminWebp from '@/assets/projects/switchfiber-admin.webp';
import switchfiberSubscriber from '@/assets/projects/switchfiber-subscriber.png';
import switchfiberSubscriberWebp from '@/assets/projects/switchfiber-subscriber.webp';
import switchfiberMobile from '@/assets/projects/switchfiber-mobile.png';
import switchfiberMobileWebp from '@/assets/projects/switchfiber-mobile.webp';

export const BRAND_ASSETS = {
  logo: '/harmony-logo.png',
  icon: '/harmony-icon.png',
  logoSvg: harmonyLogoSvg,
  iconSvg: harmonyIconSvg
};

export const FOUNDER_PHOTOS = {
  paulo: pauloPhoto,
  gene: genePhoto,
  bry: bryPhoto
};

export const FOUNDER_PHOTOS_WEBP = {
  paulo: pauloWebp,
  gene: geneWebp,
  bry: bryWebp
};

export const PROJECT_THUMBNAILS = {
  'switchfiber-admin': switchfiberAdmin,
  'switchfiber-subscriber': switchfiberSubscriber,
  'switchfiber-mobile': switchfiberMobile
};

export const PROJECT_THUMBNAILS_WEBP = {
  'switchfiber-admin': switchfiberAdminWebp,
  'switchfiber-subscriber': switchfiberSubscriberWebp,
  'switchfiber-mobile': switchfiberMobileWebp
};
