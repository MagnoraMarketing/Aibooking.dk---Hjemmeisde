import { useState } from 'react';
import { Play } from 'lucide-react';
import type { VideoLanguage } from '../utils/videoLanguage';
import { formatDuration, guidePoster, guideSrc } from '../utils/guideVideos';

// One of the short dashboard guides (public/video/guide), shown as its poster
// with a play button until pressed, so nothing but the image loads up front.
// Used on the video page and wherever a page shows the guide for its topic.

export default function GuideVideo({ slug, seconds, lang, title, playLabel }: { slug: string; seconds: number; lang: VideoLanguage; title: string; playLabel: string }) {
  const [started, setStarted] = useState(false);
  return (
    <div className="relative aspect-video bg-ink-950 rounded-xl overflow-hidden ring-1 ring-ink-200">
      {started ? (
        <video
          key={lang}
          className="absolute inset-0 w-full h-full"
          src={guideSrc(slug, lang)}
          poster={guidePoster(slug, lang)}
          autoPlay
          muted
          playsInline
          controls
          preload="metadata"
          lang={lang}
          aria-label={title}
        />
      ) : (
        <button type="button" onClick={() => setStarted(true)} aria-label={`${playLabel}: ${title}`} className="group absolute inset-0 w-full h-full">
          <img
            src={guidePoster(slug, lang)}
            alt=""
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <span className="absolute inset-0 bg-ink-950/20 group-hover:bg-ink-950/10 transition-colors" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex items-center gap-2 bg-accent-400 text-ink-950 pl-4 pr-5 py-2.5 rounded-full font-bold text-sm shadow-xl shadow-black/30 group-hover:scale-105 transition-transform">
              <Play className="w-5 h-5 fill-current" />
              {playLabel}
              <span className="font-semibold opacity-70">· {formatDuration(seconds)}</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

