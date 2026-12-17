export interface ResolvedEmbedResult {
  isValid: boolean;
  embedUrl: string | null;
  provider: string;
  reason?: string;
}

export const ALLOWED_EMBED_HOSTS = new Set<string>([
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'vimeo.com',
  'player.vimeo.com',
  'www.google.com',
  'maps.google.com',
  'open.spotify.com',
  'codepen.io',
  'slideshare.net',
  'www.slideshare.net',
  'dailymotion.com',
  'www.dailymotion.com',
  'geo.dailymotion.com',
  'w.soundcloud.com',
  'soundcloud.com',
  'embed.bsky.app',
  'bsky.app',
  'animoto.com',
  'survey.fm',
  'polldaddy.com',
  'flickr.com',
  'www.flickr.com',
]);

/**
 * Validates and converts common watch/share URLs into canonical HTTPS embed URLs
 * restricted strictly to ALLOWED_EMBED_HOSTS.
 */
export const resolveSafeEmbedUrl = (rawUrl?: string | null): ResolvedEmbedResult => {
  if (!rawUrl || !rawUrl.trim()) {
    return { isValid: false, embedUrl: null, provider: 'None', reason: 'Enter a YouTube, Vimeo, Google Maps, or Spotify URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { isValid: false, embedUrl: null, provider: 'Invalid', reason: 'Invalid URL format. Must start with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return { isValid: false, embedUrl: null, provider: 'Insecure', reason: 'Only HTTPS embed URLs are permitted.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_EMBED_HOSTS.has(host)) {
    return {
      isValid: false,
      embedUrl: null,
      provider: 'Blocked',
      reason: `Host '${host}' is not in the trusted embed allowlist.`,
    };
  }

  // YouTube short link & standard watch URL normalization -> privacy-enhanced embed
  if (host === 'youtu.be') {
    const videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        isValid: true,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        provider: 'YouTube',
      };
    }
  }

  if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
    if (parsed.pathname.startsWith('/embed/')) {
      const idPart = parsed.pathname.replace('/embed/', '').split('/')[0];
      return {
        isValid: true,
        embedUrl: `https://www.youtube-nocookie.com/embed/${idPart}`,
        provider: 'YouTube',
      };
    }
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
      return {
        isValid: true,
        embedUrl: `https://www.youtube-nocookie.com/embed/${vParam}`,
        provider: 'YouTube',
      };
    }
    return { isValid: false, embedUrl: null, provider: 'YouTube', reason: 'Could not extract a valid YouTube video ID.' };
  }

  // Vimeo normalization
  if (host === 'vimeo.com') {
    const vimeoId = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (/^\d+$/.test(vimeoId)) {
      return {
        isValid: true,
        embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
        provider: 'Vimeo',
      };
    }
  }
  if (host === 'player.vimeo.com' && parsed.pathname.startsWith('/video/')) {
    return { isValid: true, embedUrl: parsed.toString(), provider: 'Vimeo' };
  }

  // Spotify normalization
  if (host === 'open.spotify.com') {
    const cleanPath = parsed.pathname.startsWith('/embed') ? parsed.pathname : `/embed${parsed.pathname}`;
    return {
      isValid: true,
      embedUrl: `https://open.spotify.com${cleanPath}`,
      provider: 'Spotify',
    };
  }

  // Google Maps embed check
  if (host === 'www.google.com' || host === 'maps.google.com') {
    if (host === 'www.google.com' && !parsed.pathname.startsWith('/maps')) {
      return { isValid: false, embedUrl: null, provider: 'Google', reason: 'Only Google Maps URLs are permitted on google.com.' };
    }
    return {
      isValid: true,
      embedUrl: parsed.toString(),
      provider: 'Google Maps',
    };
  }

  // Dailymotion normalization
  if (host === 'dailymotion.com' || host === 'www.dailymotion.com') {
    const seg = parsed.pathname.split('/video/')[1]?.split('/')[0];
    if (seg) {
      return {
        isValid: true,
        embedUrl: `https://geo.dailymotion.com/player.html?video=${seg}`,
        provider: 'Dailymotion',
      };
    }
  }

  // SoundCloud normalization
  if (host === 'soundcloud.com') {
    return {
      isValid: true,
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(parsed.toString())}&color=%231d4ed8`,
      provider: 'SoundCloud',
    };
  }

  return { isValid: true, embedUrl: parsed.toString(), provider: host };
};
