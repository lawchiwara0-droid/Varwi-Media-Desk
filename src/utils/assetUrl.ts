const RAW_BASE_URL = import.meta.env.BASE_URL || './';
const NORMALIZED_BASE = RAW_BASE_URL.endsWith('/') ? RAW_BASE_URL : `${RAW_BASE_URL}/`;

export function withBase(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\.?\//, '');
  return `${NORMALIZED_BASE}${cleanPath}`;
}

export function normalizeAssetUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }

  if (trimmed.includes('/src/assets/images/')) {
    const filename = trimmed.split('/src/assets/images/').pop() || '';
    if (
      filename === 'team_group_lawn_hero_1796996584648.jpg' ||
      filename === 'team_rcz_lawn_hero_1796996929022.jpg'
    ) {
      return withBase('assets/aistudio/image_b5e2c3a4.png');
    }
    return withBase(`images/${filename}`);
  }

  const stripped = trimmed
    .replace(/^\/Varwi-Media-Desk\//i, '')
    .replace(/^\.\//, '')
    .replace(/^\//, '');

  if (
    stripped === 'images/team_group_lawn_hero_1796996584648.jpg' ||
    stripped === 'images/team_rcz_lawn_hero_1796996929022.jpg'
  ) {
    return withBase('assets/aistudio/image_b5e2c3a4.png');
  }

  return withBase(stripped);
}

export function isSameOriginOrInlineUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('data:') || url.startsWith('blob:')) return true;
  if (!/^https?:\/\//i.test(url)) return true;
  try {
    if (typeof window === 'undefined') return false;
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}
