// Gene - Dec, 26, 2026: searchable catalog builder and fuzzy matcher for the global Cmd+K command palette
import { SITE_META, NAV_ITEMS, ABOUT_DATA, PROJECTS_DATA } from '../data/siteContent.js';

export function buildCommandPaletteItems({ motionPaused = false } = {}) {
  const navEntries = NAV_ITEMS.map((item) => ({
    id: `nav-${item.key}`,
    group: 'Pages',
    title: item.label,
    subtitle: item.to === '/' ? 'Overview, capabilities & SwitchFiber work' : `Go to ${item.to}`,
    keywords: [item.label, item.key, item.to],
    type: 'route',
    to: item.to
  }));

  const projectEntries = PROJECTS_DATA.projects.map((p) => ({
    id: `project-${p.id}`,
    group: 'Case Studies',
    title: p.title,
    subtitle: `${p.subtitle} · ${p.metrics[0]?.value || ''}`,
    keywords: [p.id, p.title, p.subtitle, p.platform, ...(p.caseStudy.techStack || [])],
    type: 'route',
    to: `/projects/${p.id}`
  }));

  const founderEntries = ABOUT_DATA.team.founders.map((f) => ({
    id: `founder-${f.id}`,
    group: 'Founders',
    title: f.name,
    subtitle: f.role,
    keywords: [f.id, f.name, f.role, 'team', 'founder'],
    type: 'route',
    to: `/about#${f.id}`
  }));

  const actionEntries = [
    {
      id: 'action-start-project',
      group: 'Quick Actions',
      title: 'Start a Project Brief',
      subtitle: 'Open Contact Studio directly with Paulo, Gene & Bry',
      keywords: ['contact', 'brief', 'hire', 'quote', 'inquiry', 'email'],
      type: 'route',
      to: '/contact'
    },
    {
      id: 'action-copy-email',
      group: 'Quick Actions',
      title: `Copy ${SITE_META.email}`,
      subtitle: 'Copy direct studio email to clipboard',
      keywords: ['email', 'copy', 'gmail', 'mail', SITE_META.email],
      type: 'action',
      action: 'copy-email'
    },
    {
      id: 'action-toggle-motion',
      group: 'Quick Actions',
      title: motionPaused ? 'Resume Ambient Motion' : 'Pause Ambient Motion',
      subtitle: 'Toggle hero waves, 3D orb, and kinetic animations',
      keywords: ['motion', 'reduce', 'pause', 'resume', 'animation', 'accessibility'],
      type: 'action',
      action: 'toggle-motion'
    }
  ];

  return [...navEntries, ...projectEntries, ...founderEntries, ...actionEntries];
}

export function filterPaletteItems(items, rawQuery = '') {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) return items;

  const tokens = query.split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const haystack = [item.title, item.subtitle, item.group, ...(item.keywords || [])]
      .join(' ')
      .toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });
}
