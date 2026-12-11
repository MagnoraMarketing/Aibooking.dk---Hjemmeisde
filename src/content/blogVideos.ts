import type { SupportedLanguage } from '../i18n/config';

// A 45-second video per blog post (title, the guide's main points, one
// question from its FAQ, link to the full article), in the site's dark
// presentation style. Silent: every word is on screen. Danish only for now,
// so other languages keep their illustrated cover.
//
// Files: public/video/blog/<slug>-da.mp4, with the frame used as the post's
// cover next to it as <slug>-da.jpg (1280x720).
const DANISH_BLOG_VIDEOS = new Set<string>([
  'ai-telefonpasning-uden-for-aabningstid',
  'ai-telefonpasning-webshop-haandvaerker-klinik-kontor',
  'ai-bestiller-bud-levering-uber-direct-just-eat',
  'hvad-koster-en-ai-receptionist',
]);

export const BLOG_VIDEO_DURATION_SECONDS = 45;
export const BLOG_VIDEO_UPLOAD_DATE = '2026-12-11';

export function hasBlogVideo(slug: string, lang: SupportedLanguage): boolean {
  return lang === 'da' && DANISH_BLOG_VIDEOS.has(slug);
}

export function blogVideoSrc(slug: string): string {
  return `/video/blog/${slug}-da.mp4`;
}

export function blogVideoPoster(slug: string): string {
  return `/video/blog/${slug}-da.jpg`;
}

/** The image to show for a post on cards and in the hero: the video frame where there is one. */
export function blogCoverImage(post: { slug: string; image_url: string }, lang: SupportedLanguage): string {
  return hasBlogVideo(post.slug, lang) ? blogVideoPoster(post.slug) : post.image_url;
}
