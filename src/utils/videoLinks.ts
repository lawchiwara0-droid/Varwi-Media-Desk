import { withBase } from './assetUrl';

export type VideoPlatform = 'youtube' | 'facebook' | 'tiktok' | 'whatsapp' | 'external';

export interface VideoLinkMeta {
  platform: VideoPlatform;
  platformLabel: string;
  thumbnailUrl: string | null;
}

const FALLBACK_THUMB_YT = withBase('images/team_media_worship_action_1796996365972.jpg');
const FALLBACK_THUMB_FB = withBase('images/team_uniform_choir_hero_1796996367544.jpg');

export function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'embed') &&
        /^[a-zA-Z0-9_-]{11}$/.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function isHeavyRawVideoUrl(url: string): boolean {
  const clean = url.trim().toLowerCase().split('?')[0];
  return /\.(mp4|mov|webm|mkv|avi|m4v)$/.test(clean);
}

export function getVideoLinkMeta(url: string): VideoLinkMeta {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    const videoId = extractYouTubeVideoId(url);
    return {
      platform: 'youtube',
      platformLabel: 'YouTube',
      // mqdefault.jpg is ~10-15 KB (320x180) - ideal for low-data bundles
      thumbnailUrl: videoId
        ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`
        : FALLBACK_THUMB_YT,
    };
  }
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) {
    return {
      platform: 'facebook',
      platformLabel: 'Facebook Video',
      thumbnailUrl: FALLBACK_THUMB_FB,
    };
  }
  if (lower.includes('tiktok.com')) {
    return {
      platform: 'tiktok',
      platformLabel: 'TikTok',
      thumbnailUrl: FALLBACK_THUMB_YT,
    };
  }
  if (lower.includes('whatsapp.com') || lower.includes('wa.me')) {
    return {
      platform: 'whatsapp',
      platformLabel: 'WhatsApp',
      thumbnailUrl: FALLBACK_THUMB_YT,
    };
  }
  return {
    platform: 'external',
    platformLabel: 'External Video',
    thumbnailUrl: FALLBACK_THUMB_YT,
  };
}
