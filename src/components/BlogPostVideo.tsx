import JsonLd from './JsonLd';
import {
  BLOG_VIDEO_DURATION_SECONDS,
  BLOG_VIDEO_UPLOAD_DATE,
  blogVideoPoster,
  blogVideoSrc,
} from '../content/blogVideos';

interface BlogPostVideoProps {
  slug: string;
  title: string;
  description: string;
}

// The post's own short video in place of its cover image. Loads nothing but
// the poster until the reader presses play.
export default function BlogPostVideo({ slug, title, description }: BlogPostVideoProps) {
  const origin = 'https://www.aibooking.dk';
  return (
    <>
      <video
        className="w-full h-full object-cover bg-ink-950"
        src={blogVideoSrc(slug)}
        poster={blogVideoPoster(slug)}
        controls
        playsInline
        preload="none"
        aria-label={title}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          name: title,
          description,
          thumbnailUrl: `${origin}${blogVideoPoster(slug)}`,
          contentUrl: `${origin}${blogVideoSrc(slug)}`,
          uploadDate: BLOG_VIDEO_UPLOAD_DATE,
          duration: `PT${BLOG_VIDEO_DURATION_SECONDS}S`,
          inLanguage: 'da',
        }}
      />
    </>
  );
}
