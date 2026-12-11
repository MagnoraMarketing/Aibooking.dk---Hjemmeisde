import type { VideoLanguage } from './videoLanguage';

// Files of the short dashboard guides in public/video/guide.
export const guideSrc = (slug: string, lang: VideoLanguage) => `/video/guide/guide-${slug}-${lang}.mp4`;
export const guidePoster = (slug: string, lang: VideoLanguage) => `/video/guide/guide-${slug}-${lang}.jpg`;
export const formatDuration = (s: number) => `0:${String(s).padStart(2, '0')}`;
