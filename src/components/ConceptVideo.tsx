import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, PlayCircle, ArrowRight, Film, Languages } from 'lucide-react';
import type { SupportedLanguage } from '../i18n/config';
import { buildLocalizedPath, localizedUrl } from '../utils/localePaths';
import JsonLd from './JsonLd';

// Four-minute presentation of the concept for small and medium-sized
// businesses: missed calls and messages, one AI assistant for phone, chat,
// voice widget and online shop, a fictional plumber's site where a customer
// books a visit with the voice widget and moves it by chat, webshop service,
// benefits, dashboard and prices. The video has no speech and no music: every
// text is on screen, so there is one recording per language (prices in DKK
// for Danish, EUR otherwise). Portuguese has no site of its own; visitors
// whose browser prefers Portuguese get that version on the English pages.

export type VideoLanguage = SupportedLanguage | 'pt';

const VIDEO_LANGUAGES: { lang: VideoLanguage; label: string }[] = [
  { lang: 'da', label: 'Dansk' },
  { lang: 'en', label: 'English' },
  { lang: 'es', label: 'Español' },
  { lang: 'de', label: 'Deutsch' },
  { lang: 'fr', label: 'Français' },
  { lang: 'pt', label: 'Português' },
];
const videoSrc = (lang: VideoLanguage) => `/video/aibooking-praesentation-${lang}.mp4`;
const posterSrc = (lang: VideoLanguage) => `/video/aibooking-praesentation-${lang}.jpg`;
const DURATION_SECONDS = 240;
const UPLOAD_DATE = '2026-12-10';

// Where each chapter starts, in seconds. Same order as `chapters` in the
// conceptVideo translation files.
const CONCEPT_CHAPTER_STARTS = [0, 13, 30, 56, 72, 140, 164, 194, 214, 230];

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function chapterIndexAt(time: number) {
  let index = 0;
  CONCEPT_CHAPTER_STARTS.forEach((start, i) => {
    if (time >= start) index = i;
  });
  return index;
}

function usePageLanguage(): SupportedLanguage {
  const { i18n } = useTranslation('conceptVideo');
  return (i18n.resolvedLanguage || i18n.language) as SupportedLanguage;
}

// The video follows the page language. The browser language is only read
// after the first render (pages are prerendered), and only changes the choice
// on English pages, for Portuguese-speaking visitors.
function useVideoLanguage(): [VideoLanguage, (lang: VideoLanguage) => void] {
  const pageLang = usePageLanguage();
  const [lang, setLang] = useState<VideoLanguage>(pageLang);
  useEffect(() => {
    const browser = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
    setLang(pageLang === 'en' && browser.startsWith('pt') ? 'pt' : pageLang);
  }, [pageLang]);
  return [lang, setLang];
}

interface PlayerProps {
  // Start the video here (seconds) when it is played from the poster.
  startAt?: number;
  tone?: 'dark' | 'light';
  // Called with the current time while playing, for the chapter list.
  onTime?: (seconds: number) => void;
  // Lets the chapter list jump to a time.
  seekRef?: React.MutableRefObject<((seconds: number) => void) | null>;
  className?: string;
}

// The player alone: a lazy-loaded poster with a play button, the video once
// started, and the language picker. Nothing is downloaded until play.
export function ConceptVideoPlayer({ startAt = 0, tone = 'dark', onTime, seekRef, className = '' }: PlayerProps) {
  const { t } = useTranslation('conceptVideo');
  const [lang, setLang] = useVideoLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const pending = useRef<number | null>(null);
  const dark = tone === 'dark';

  function cueAndPlay(seconds: number) {
    const video = videoRef.current;
    if (!video) {
      pending.current = seconds;
      setStarted(true);
      return;
    }
    const go = () => {
      video.currentTime = seconds;
      void video.play().catch(() => {});
    };
    if (video.readyState >= 1) go();
    else video.addEventListener('loadedmetadata', go, { once: true });
  }

  if (seekRef) seekRef.current = cueAndPlay;

  // When the video element appears (after the first play, or after a
  // language change), start it at the requested time.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !started) return;
    const onTimeUpdate = () => onTime?.(video.currentTime);
    video.addEventListener('timeupdate', onTimeUpdate);
    if (pending.current !== null) {
      const seconds = pending.current;
      pending.current = null;
      const go = () => {
        if (seconds > 0) video.currentTime = seconds;
        void video.play().catch(() => {});
      };
      if (video.readyState >= 1) go();
      else video.addEventListener('loadedmetadata', go, { once: true });
    }
    return () => video.removeEventListener('timeupdate', onTimeUpdate);
  }, [started, lang, onTime]);

  function chooseLanguage(next: VideoLanguage) {
    if (next === lang) return;
    // Keep the position when switching language mid-video.
    if (started && videoRef.current) pending.current = videoRef.current.currentTime;
    setLang(next);
  }

  return (
    <div className={className}>
      <div className={`rounded-2xl overflow-hidden shadow-2xl ${dark ? 'ring-1 ring-white/10 shadow-black/50' : 'ring-1 ring-ink-200 shadow-ink-900/15'}`}>
        <div className="relative bg-ink-950 aspect-video">
          {started ? (
            <video
              key={lang}
              ref={videoRef}
              className="absolute inset-0 w-full h-full"
              src={videoSrc(lang)}
              poster={posterSrc(lang)}
              preload="metadata"
              playsInline
              muted
              controls
              lang={lang}
              aria-label={t('schema.name')}
            />
          ) : (
            <button
              type="button"
              onClick={() => cueAndPlay(startAt)}
              aria-label={t('play')}
              className="group absolute inset-0 w-full h-full"
            >
              <img
                src={posterSrc(lang)}
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <span className="absolute inset-0 bg-ink-950/30 group-hover:bg-ink-950/20 transition-colors" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex items-center gap-3 bg-accent-400 text-ink-950 pl-5 pr-6 py-3.5 rounded-full font-bold shadow-xl shadow-black/30 group-hover:scale-105 transition-transform">
                  <Play className="w-6 h-6 fill-current" />
                  {t('play')}
                  <span className="font-semibold opacity-70">· 4:00</span>
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
      <div className={`mt-3 flex flex-wrap items-center gap-1.5 text-sm ${dark ? 'text-ink-300' : 'text-ink-600'}`}>
        <span className="inline-flex items-center gap-1.5 mr-1">
          <Languages className="w-4 h-4" aria-hidden="true" />
          {t('languageLabel')}
        </span>
        {VIDEO_LANGUAGES.map((option) => {
          const active = option.lang === lang;
          return (
            <button
              key={option.lang}
              type="button"
              onClick={() => chooseLanguage(option.lang)}
              aria-pressed={active}
              lang={option.lang}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                active
                  ? dark ? 'bg-accent-400 text-ink-950 border-accent-400' : 'bg-brand-600 text-white border-brand-600'
                  : dark ? 'border-white/15 hover:bg-white/10' : 'border-ink-200 hover:bg-ink-50'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ConceptVideoProps {
  // The page the section is on (unprefixed, e.g. '/widget'), for the chapter
  // links in the structured data.
  pagePath: string;
  tone?: 'dark' | 'light';
  // 'section' is a full-width page section with chapters; 'compact' fits in
  // an article column (blog posts).
  variant?: 'section' | 'compact';
  className?: string;
}

export default function ConceptVideo({ pagePath, tone = 'dark', variant = 'section', className = '' }: ConceptVideoProps) {
  const { t } = useTranslation('conceptVideo');
  const pageLang = usePageLanguage();
  const chapters = t('chapters', { returnObjects: true }) as string[];
  const [active, setActive] = useState(-1);
  const seekRef = useRef<((seconds: number) => void) | null>(null);
  // The compact variant is always on a white card.
  const dark = variant === 'section' && tone === 'dark';
  const pageUrl = localizedUrl(pageLang, pagePath);
  const trialHref = buildLocalizedPath(pageLang, '/proeveperiode');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: t('schema.name'),
    description: t('schema.description'),
    thumbnailUrl: [`https://www.aibooking.dk${posterSrc(pageLang)}`],
    uploadDate: UPLOAD_DATE,
    duration: 'PT4M',
    inLanguage: pageLang,
    contentUrl: `https://www.aibooking.dk${videoSrc(pageLang)}`,
    hasPart: chapters.map((title, i) => ({
      '@type': 'Clip',
      name: title,
      startOffset: CONCEPT_CHAPTER_STARTS[i],
      endOffset: CONCEPT_CHAPTER_STARTS[i + 1] ?? DURATION_SECONDS,
      url: `${pageUrl}#praesentationsvideo`,
    })),
  };

  const onTime = useCallback((seconds: number) => setActive(chapterIndexAt(seconds)), []);

  const chapterList = (
    <ol aria-label={t('chaptersLabel')} className={variant === 'compact' ? 'grid sm:grid-cols-2 gap-x-4 gap-y-1 mt-4' : 'space-y-1'}>
      {chapters.map((title, i) => {
        const isActive = i === active;
        return (
          <li key={title}>
            <button
              type="button"
              onClick={() => seekRef.current?.(CONCEPT_CHAPTER_STARTS[i])}
              aria-label={t('chapterAt', { time: formatTime(CONCEPT_CHAPTER_STARTS[i]), title })}
              aria-current={isActive ? 'step' : undefined}
              className={`w-full text-left flex gap-3 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                isActive
                  ? dark ? 'bg-brand-600/25 ring-1 ring-brand-400/40' : 'bg-brand-50 ring-1 ring-brand-200'
                  : dark ? 'hover:bg-white/5' : 'hover:bg-ink-50'
              }`}
            >
              <span className={`shrink-0 w-10 font-semibold tabular-nums ${dark ? 'text-accent-300' : 'text-brand-700'}`}>
                {formatTime(CONCEPT_CHAPTER_STARTS[i])}
              </span>
              <span className={dark ? 'text-white' : 'text-ink-800'}>{title}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );

  if (variant === 'compact') {
    return (
      <section id="praesentationsvideo" className={`not-prose my-12 rounded-2xl border border-ink-200 bg-white p-5 sm:p-7 scroll-mt-24 ${className}`}>
        <JsonLd data={schema} />
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 mb-2">
          <Film className="w-4 h-4" />
          {t('badge')}
        </p>
        <h2 className="text-2xl font-bold text-ink-900 mb-2">{t('compactTitle')}</h2>
        <p className="text-ink-600 mb-5">{t('compactSubtitle')}</p>
        <ConceptVideoPlayer tone="light" onTime={onTime} seekRef={seekRef} />
        {chapterList}
      </section>
    );
  }

  return (
    <section
      id="praesentationsvideo"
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
            <ConceptVideoPlayer tone={tone} onTime={onTime} seekRef={seekRef} />
            <p className={`mt-3 text-sm ${dark ? 'text-ink-400' : 'text-ink-500'}`}>{t('note')}</p>
          </div>
          <div className="lg:col-span-4">
            <h3 className={`text-sm font-semibold uppercase tracking-wide mb-3 ${dark ? 'text-ink-300' : 'text-ink-500'}`}>{t('chaptersLabel')}</h3>
            {chapterList}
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
