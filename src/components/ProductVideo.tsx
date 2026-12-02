import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, PlayCircle, ArrowRight, Film, ChevronDown, ListVideo } from 'lucide-react';
import type { SupportedLanguage } from '../i18n/config';
import { buildLocalizedPath, localizedUrl } from '../utils/localePaths';
import JsonLd from './JsonLd';

// One-minute walkthrough of the Aibooking dashboard with a fictional clinic
// and online shop. There is one recording per site language: the dashboard,
// the example website, the chat and the phone call are all shown in that
// language (prices in DKK for Danish, EUR otherwise). The video has no speech,
// only quiet music; subtitles in the page's language are switched on by
// default, and the other languages can be picked in the player.

const LANGUAGES: { lang: SupportedLanguage; label: string }[] = [
  { lang: 'da', label: 'Dansk' },
  { lang: 'en', label: 'English' },
  { lang: 'es', label: 'Español' },
  { lang: 'de', label: 'Deutsch' },
  { lang: 'fr', label: 'Français' },
];
const videoSrc = (lang: SupportedLanguage) => `/video/aibooking-produktdemo-${lang}.mp4`;
const posterSrc = (lang: SupportedLanguage) => `/video/aibooking-produktdemo-${lang}.jpg`;
const captionsSrc = (lang: SupportedLanguage) => `/video/aibooking-produktdemo-${lang}.vtt`;
const DURATION_SECONDS = 60;
const UPLOAD_DATE = '2026-12-02';

// Where each chapter starts, in seconds. Same order as `chapters` in the
// productVideo translation files.
const CHAPTER_STARTS = [0, 9, 13, 17.3, 21.6, 25, 29.7, 35, 39.4, 44.6, 49.6, 54.1];

interface Chapter {
  title: string;
  text: string;
}

interface ProductVideoProps {
  // The page the section is on (unprefixed, e.g. '/funktioner'), for the
  // chapter links in the structured data.
  pagePath: string;
  tone?: 'dark' | 'light';
  className?: string;
}

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function chapterIndexAt(time: number) {
  let index = 0;
  CHAPTER_STARTS.forEach((start, i) => {
    if (time >= start) index = i;
  });
  return index;
}

export default function ProductVideo({ pagePath, tone = 'dark', className = '' }: ProductVideoProps) {
  const { t, i18n } = useTranslation('productVideo');
  const lang = (i18n.resolvedLanguage || i18n.language) as SupportedLanguage;
  const chapters = t('chapters', { returnObjects: true }) as Chapter[];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState(0);
  // On phones and tablets the chapter list is folded away under a button, so
  // it doesn't push the rest of the page down. On large screens it sits next
  // to the video and is always shown.
  const [chaptersOpen, setChaptersOpen] = useState(false);

  const dark = tone === 'dark';
  const pageUrl = localizedUrl(lang, pagePath);
  const trialHref = buildLocalizedPath(lang, '/proeveperiode');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: t('schema.name'),
    description: t('schema.description'),
    thumbnailUrl: [`https://www.aibooking.dk${posterSrc(lang)}`],
    uploadDate: UPLOAD_DATE,
    duration: 'PT1M',
    inLanguage: lang,
    contentUrl: `https://www.aibooking.dk${videoSrc(lang)}`,
    hasPart: chapters.map((chapter, i) => ({
      '@type': 'Clip',
      name: chapter.title,
      startOffset: Math.floor(CHAPTER_STARTS[i]),
      endOffset: Math.floor(CHAPTER_STARTS[i + 1] ?? DURATION_SECONDS),
      url: `${pageUrl}?t=${Math.floor(CHAPTER_STARTS[i])}#produktvideo`,
    })),
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setActive(chapterIndexAt(video.currentTime));
    const onPlay = () => { setPlaying(true); setStarted(true); };
    const onPause = () => setPlaying(false);
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onPause);

    // A chapter link from search results (?t=17#produktvideo) opens the page
    // at the video, cued to that chapter.
    const requested = Number(new URLSearchParams(window.location.search).get('t'));
    if (Number.isFinite(requested) && requested > 0 && requested < DURATION_SECONDS) {
      video.preload = 'metadata';
      const cue = () => { video.currentTime = requested; setActive(chapterIndexAt(requested)); setStarted(true); };
      if (video.readyState >= 1) cue(); else video.addEventListener('loadedmetadata', cue, { once: true });
    }

    return () => {
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onPause);
    };
    // The <video> is re-created when the language changes (see its key).
  }, [lang]);

  function playFrom(seconds?: number) {
    const video = videoRef.current;
    if (!video) return;
    if (seconds !== undefined) {
      video.currentTime = seconds;
      setActive(chapterIndexAt(seconds));
    }
    setStarted(true);
    void video.play().catch(() => {});
  }

  const current = chapters[active];

  return (
    <section
      id="produktvideo"
      className={`relative py-20 md:py-28 overflow-hidden scroll-mt-20 ${dark ? 'bg-ink-950' : 'bg-ink-50/60'} ${className}`}
    >
      <JsonLd data={schema} />
      {dark && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] bg-[length:32px_32px]" />
          <div className="absolute -top-40 right-0 w-[560px] h-[560px] bg-brand-600/20 rounded-full blur-3xl" />
        </>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${dark ? 'bg-white/5 text-accent-300 border-white/10' : 'bg-brand-50 text-brand-700 border-brand-100'}`}>
            <Film className="w-4 h-4" />
            {t('badge')}
          </div>
          <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight ${dark ? 'text-white' : 'text-ink-900'}`}>{t('title')}</h2>
          <p className={`text-lg leading-relaxed ${dark ? 'text-ink-300' : 'text-ink-600'}`}>{t('subtitle')}</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-8">
            <div className={`rounded-2xl overflow-hidden shadow-2xl ${dark ? 'ring-1 ring-white/10 shadow-black/50' : 'ring-1 ring-ink-200 shadow-ink-900/15'}`}>
              <div className={`flex items-center gap-2 px-4 h-9 ${dark ? 'bg-ink-800' : 'bg-ink-100'}`}>
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
                <span className={`ml-3 text-xs truncate ${dark ? 'text-ink-400' : 'text-ink-500'}`}>app.aibooking.dk</span>
              </div>
              <div className="relative bg-ink-900 aspect-video">
                <video
                  key={lang}
                  ref={videoRef}
                  className="absolute inset-0 w-full h-full"
                  src={videoSrc(lang)}
                  poster={posterSrc(lang)}
                  preload="none"
                  playsInline
                  controls={started}
                  aria-label={t('schema.name')}
                >
                  {LANGUAGES.map((option) => (
                    <track
                      key={option.lang}
                      kind="subtitles"
                      src={captionsSrc(option.lang)}
                      srcLang={option.lang}
                      label={option.label}
                      default={option.lang === lang}
                    />
                  ))}
                </video>
                {!started && (
                  <button
                    type="button"
                    onClick={() => playFrom()}
                    aria-label={t('play')}
                    className="group absolute inset-0 flex items-center justify-center bg-ink-950/35 hover:bg-ink-950/25 transition-colors"
                  >
                    <span className="flex items-center gap-3 bg-accent-400 text-ink-950 pl-5 pr-6 py-3.5 rounded-full font-bold shadow-xl shadow-black/30 group-hover:scale-105 transition-transform">
                      <Play className="w-6 h-6 fill-current" />
                      {t('play')}
                    </span>
                  </button>
                )}
                {started && current && (
                  <div
                    aria-live="polite"
                    className={`pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[80%] rounded-xl bg-ink-950/80 backdrop-blur px-3.5 py-2 text-white shadow-lg transition-opacity duration-300 ${playing ? 'opacity-100' : 'opacity-90'}`}
                  >
                    <p className="text-xs font-semibold text-accent-300">{formatTime(CHAPTER_STARTS[active])} · {active + 1}/{chapters.length}</p>
                    <p className="text-sm sm:text-base font-semibold leading-snug">{current.title}</p>
                  </div>
                )}
              </div>
            </div>
            <p className={`mt-4 text-sm ${dark ? 'text-ink-400' : 'text-ink-500'}`}>
              {t('note')}
            </p>
          </div>

          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => setChaptersOpen((open) => !open)}
              aria-expanded={chaptersOpen}
              aria-controls="produktvideo-kapitler"
              className={`lg:hidden w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3 font-semibold border transition-colors ${
                dark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-ink-200 text-ink-900 hover:bg-ink-50'
              }`}
            >
              <span className="flex items-center gap-2">
                <ListVideo className={`w-5 h-5 ${dark ? 'text-accent-300' : 'text-brand-600'}`} />
                {chaptersOpen ? t('hideChapters') : t('showChapters')}
                <span className={`text-sm font-normal ${dark ? 'text-ink-400' : 'text-ink-500'}`}>({chapters.length})</span>
              </span>
              <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${chaptersOpen ? 'rotate-180' : ''}`} />
            </button>
            <h3 className={`hidden lg:block text-sm font-semibold uppercase tracking-wide mb-3 ${dark ? 'text-ink-400' : 'text-ink-500'}`}>{t('chaptersLabel')}</h3>
            <ol id="produktvideo-kapitler" aria-label={t('chaptersLabel')} className={`space-y-1.5 mt-3 lg:mt-0 ${chaptersOpen ? 'block' : 'hidden'} lg:block`}>
              {chapters.map((chapter, i) => {
                const isActive = started && i === active;
                return (
                  <li key={chapter.title}>
                    <button
                      type="button"
                      onClick={() => {
                        playFrom(CHAPTER_STARTS[i]);
                        // On small screens the video is above the list: bring it into view.
                        if (!window.matchMedia('(min-width: 1024px)').matches) {
                          videoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                      }}
                      aria-label={t('chapterAt', { time: formatTime(CHAPTER_STARTS[i]), title: chapter.title })}
                      aria-current={isActive ? 'step' : undefined}
                      className={`w-full text-left flex gap-3 rounded-xl px-3 py-2 transition-colors ${
                        isActive
                          ? dark ? 'bg-brand-600/25 ring-1 ring-brand-400/40' : 'bg-brand-50 ring-1 ring-brand-200'
                          : dark ? 'hover:bg-white/5' : 'hover:bg-white'
                      }`}
                    >
                      <span className={`mt-0.5 shrink-0 w-10 text-xs font-semibold tabular-nums ${isActive ? (dark ? 'text-accent-300' : 'text-brand-700') : dark ? 'text-ink-300' : 'text-ink-500'}`}>
                        {formatTime(CHAPTER_STARTS[i])}
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-sm font-semibold ${dark ? 'text-white' : 'text-ink-900'}`}>{chapter.title}</span>
                        <span className={`block text-xs leading-relaxed ${dark ? 'text-ink-400' : 'text-ink-500'}`}>{chapter.text}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <a
              href={trialHref}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-accent-400 text-ink-950 px-6 py-3 rounded-xl font-bold hover:bg-accent-300 transition-colors"
            >
              <PlayCircle className="w-5 h-5" />
              {t('cta')}
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
