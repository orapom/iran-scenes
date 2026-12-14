// Day or night for every page: ?theme=day|night, else what was picked last, else the system setting.
const K = 'iran-scenes.theme';
export function initialTheme() {
  const q = new URLSearchParams(location.search).get('theme');
  if (q === 'day' || q === 'night') return q;
  try { const s = localStorage.getItem(K); if (s === 'day' || s === 'night') return s; } catch {}
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
}
export function applyTheme(th) {
  document.documentElement.dataset.theme = th;
  try { localStorage.setItem(K, th); } catch {}
}
export const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
export const MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>';
