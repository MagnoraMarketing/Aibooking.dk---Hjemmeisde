import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, ArrowRight, Headphones, CheckCircle2, Phone, Languages, FileText, Calendar, ShoppingBag } from 'lucide-react';
import { buildLocalizedPath } from '../utils/localePaths';
import { DEMO_PHONE_DISPLAY, DEMO_PHONE_TEL } from '../utils/demoPhone';
import { VIDEO_LANGUAGES, usePageLanguage, useVideoLanguage, type VideoLanguage } from '../utils/videoLanguage';
import { AUDIO_EXAMPLES, audioExampleSrc, type AudioTrack } from '../content/audioExamples';
import JsonLd from './JsonLd';

// Two example conversations, one recording per language: a plumbing firm
// where a customer books a visit and later moves it, and an online shop
// where a customer asks about a product and an order. They are made with AI
// voices and fictional customers; the AI introduces itself as an AI and the
// only email address spoken is our own. The player follows the page language
// (Portuguese on English pages for Portuguese browsers) and has a language
// picker. Duration, chapters and waveform come from src/content/audioExamples.ts;
// the transcript is fetched only when it is opened.

const TRACKS: AudioTrack[] = ['booking', 'webshop'];
const AVAILABLE = VIDEO_LANGUAGES.filter((option) => TRACKS.every((track) => AUDIO_EXAMPLES[track][option.lang]));

interface TranscriptLine { speaker: 'ai' | 'c'; text: string; start: number }

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function availableLanguage(lang: VideoLanguage): VideoLanguage {
  if (AVAILABLE.some((option) => option.lang === lang)) return lang;
  return AVAILABLE.some((option) => option.lang === 'en') ? 'en' : AVAILABLE[0].lang;
}

function useAudioSchema(track: AudioTrack) {
  const { t } = useTranslation('audioDemo');
  const pageLang = usePageLanguage();
  const lang = availableLanguage(pageLang);
  const meta = AUDIO_EXAMPLES[track][lang];
  if (!meta) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'AudioObject',
    name: t(`schema.${track}.name`),
    description: t(`schema.${track}.description`),
    contentUrl: `https://www.aibooking.dk${audioExampleSrc(track, lang)}`,
    encodingFormat: 'audio/mpeg',
    duration: `PT${Math.floor(meta.duration / 60)}M${Math.round(meta.duration % 60)}S`,
    inLanguage: lang,
  };
}

function AudioPlayer({ dark, initialTrack }: { dark: boolean; initialTrack: AudioTrack }) {
  const { t } = useTranslation('audioDemo');
  const [pickedLang, setLang] = useVideoLanguage();
  const lang = availableLanguage(pickedLang);
  const [track, setTrack] = useState<AudioTrack>(initialTrack);
  const meta = AUDIO_EXAMPLES[track][lang]!;
  const audioRef = useRef<HTMLAudioElement>(null);
  const resume = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [transcript, setTranscript] = useState<{ key: string; lines: TranscriptLine[] } | null>(null);
  const duration = meta.duration;
  const maxPeak = Math.max(...meta.peaks);
  const key = `${track}-${lang}`;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrent(audio.currentTime);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onPause);
    setCurrent(0);
    // Keep playing when the visitor switches example or language mid-play.
    if (resume.current) {
      resume.current = false;
      void audio.play().catch(() => {});
    }
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onPause);
    };
  }, [key]);

  useEffect(() => {
    if (!showTranscript || transcript?.key === key) return;
    let cancelled = false;
    fetch(audioExampleSrc(track, lang).replace(/\.mp3$/, '.json'))
      .then((response) => response.json())
      .then((data: { lines: TranscriptLine[] }) => {
        if (!cancelled) setTranscript({ key, lines: data.lines });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [showTranscript, key, track, lang, transcript?.key]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play();
    else audio.pause();
  };

  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(Math.max(seconds, 0), duration);
    setCurrent(audio.currentTime);
  };

  const switchTo = (nextTrack: AudioTrack, nextLang: VideoLanguage) => {
    resume.current = playing;
    setTrack(nextTrack);
    setLang(nextLang);
  };

  const progress = duration ? current / duration : 0;
  const muted = dark ? 'text-ink-400' : 'text-ink-600';
  const chip = (active: boolean) =>
    `px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
      active
        ? dark ? 'bg-accent-400 text-ink-950 border-accent-400' : 'bg-brand-600 text-white border-brand-600'
        : dark ? 'border-white/15 text-ink-200 hover:bg-white/10' : 'border-ink-200 text-ink-700 hover:bg-ink-50'
    }`;

  return (
    <div
      className={
        dark
          ? 'bg-white/5 border border-white/10 rounded-3xl p-5 sm:p-6 backdrop-blur'
          : 'bg-white border border-ink-200 rounded-3xl p-5 sm:p-6 shadow-lg'
      }
    >
      <div className="grid grid-cols-2 gap-2 mb-5" role="group">
        {TRACKS.map((option) => {
          const Icon = option === 'booking' ? Calendar : ShoppingBag;
          const active = option === track;
          return (
            <button
              key={option}
              type="button"
              onClick={() => switchTo(option, lang)}
              aria-pressed={active}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold border transition-colors ${
                active
                  ? dark ? 'bg-white text-ink-950 border-white' : 'bg-ink-900 text-white border-ink-900'
                  : dark ? 'border-white/15 text-ink-200 hover:bg-white/10' : 'border-ink-200 text-ink-700 hover:bg-ink-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t(`tracks.${option}.label`)}</span>
            </button>
          );
        })}
      </div>

      <audio key={key} ref={audioRef} src={audioExampleSrc(track, lang)} preload="none" lang={lang} />
      <div className="flex items-center gap-4 sm:gap-5">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t('player.pause') : t('player.play')}
          className="relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-accent-400 text-ink-950 flex items-center justify-center shadow-xl hover:bg-accent-300 hover:scale-105 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-accent-400/40"
        >
          {!playing && <span className="absolute inset-0 rounded-full bg-accent-400/40 animate-ping" />}
          {playing ? (
            <Pause className="relative w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" />
          ) : (
            <Play className="relative w-7 h-7 sm:w-8 sm:h-8 ml-1" fill="currentColor" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className={`text-sm font-semibold mb-2 ${dark ? 'text-white' : 'text-ink-900'}`}>{t(`tracks.${track}.title`)}</div>
          <div
            role="slider"
            tabIndex={0}
            aria-label={t('player.seek')}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(current)}
            aria-valuetext={t('player.of', { current: formatTime(current), total: formatTime(duration) })}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              seekTo(((e.clientX - rect.left) / rect.width) * duration);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') seekTo(current + 10);
              if (e.key === 'ArrowLeft') seekTo(current - 10);
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                toggle();
              }
            }}
            className="flex items-center gap-[2px] h-12 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 rounded"
          >
            {meta.peaks.map((peak, i) => {
              const played = (i + 0.5) / meta.peaks.length <= progress;
              const height = 12 + (peak / maxPeak) * 88;
              return (
                <span
                  key={i}
                  className={`flex-1 rounded-full transition-colors ${
                    played ? 'bg-accent-400' : dark ? 'bg-white/20' : 'bg-ink-200'
                  } ${i % 2 === 1 ? 'hidden sm:block' : ''}`}
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>
          <div className={`flex justify-between text-xs mt-2 tabular-nums ${muted}`}>
            <span>{formatTime(current)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label={t('player.chapters')}>
        {meta.chapters.map((chapter) => (
          <button
            key={chapter.title}
            type="button"
            onClick={() => {
              seekTo(chapter.start);
              void audioRef.current?.play().catch(() => {});
            }}
            className={chip(current >= chapter.start && meta.chapters.every((c) => c.start <= chapter.start || current < c.start))}
          >
            {formatTime(chapter.start)} · {chapter.title}
          </button>
        ))}
      </div>

      <div className={`mt-4 flex flex-wrap items-center gap-1.5 text-sm ${muted}`}>
        <span className="inline-flex items-center gap-1.5 mr-1">
          <Languages className="w-4 h-4" aria-hidden="true" />
          {t('player.languageLabel')}
        </span>
        {AVAILABLE.map((option) => (
          <button
            key={option.lang}
            type="button"
            onClick={() => switchTo(track, option.lang)}
            aria-pressed={option.lang === lang}
            lang={option.lang}
            className={chip(option.lang === lang)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setShowTranscript(!showTranscript)}
        aria-expanded={showTranscript}
        className={`mt-4 inline-flex items-center gap-1.5 text-sm font-semibold ${dark ? 'text-accent-300 hover:text-accent-200' : 'text-brand-700 hover:text-brand-800'}`}
      >
        <FileText className="w-4 h-4" />
        {showTranscript ? t('player.hideTranscript') : t('player.transcript')}
      </button>
      {showTranscript && (
        <ol lang={lang} className={`mt-3 max-h-72 overflow-y-auto space-y-2 text-sm pr-1 ${dark ? 'text-ink-200' : 'text-ink-700'}`}>
          {transcript?.key === key &&
            transcript.lines.map((line) => (
              <li key={`${line.start}-${line.speaker}`}>
                <button type="button" onClick={() => seekTo(line.start)} className="text-left">
                  <span className={`font-semibold ${line.speaker === 'ai' ? (dark ? 'text-accent-300' : 'text-brand-700') : dark ? 'text-white' : 'text-ink-900'}`}>
                    {line.speaker === 'ai' ? t('player.ai') : t('player.customer')}:
                  </span>{' '}
                  {line.text}
                </button>
              </li>
            ))}
        </ol>
      )}
    </div>
  );
}

interface BookingAudioDemoProps {
  /** `section`: full-width page section. `inline`: compact card inside a blog post. */
  variant?: 'section' | 'inline';
  /** Which example starts selected. */
  track?: AudioTrack;
  className?: string;
}

export default function BookingAudioDemo(props: BookingAudioDemoProps) {
  // No recordings published yet: show nothing rather than an empty player.
  if (AVAILABLE.length === 0) return null;
  return <AudioDemo {...props} />;
}

function AudioDemo({ variant = 'section', track = 'booking', className = '' }: BookingAudioDemoProps) {
  const { t } = useTranslation('audioDemo');
  const pageLang = usePageLanguage();
  const trialHref = buildLocalizedPath(pageLang, '/proeveperiode');
  const schemaData = useAudioSchema(track);
  const schema = schemaData ? <JsonLd data={schemaData} /> : null;
  const points = t('points', { returnObjects: true }) as string[];
  const minutes = Math.round((AUDIO_EXAMPLES[track][availableLanguage(pageLang)]?.duration ?? 0) / 60);

  if (variant === 'inline') {
    return (
      <aside className={`relative overflow-hidden rounded-3xl bg-ink-950 p-6 sm:p-8 ${className || 'my-12'}`}>
        {schema}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/5 text-accent-300 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-white/10 mb-4">
            <Headphones className="w-3.5 h-3.5" />
            {t('inline.badge', { duration: minutes })}
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">{t('inline.title')}</h2>
          <p className="text-ink-300 mb-6">{t('inline.text')}</p>
          <AudioPlayer dark initialTrack={track} />
          <p className="text-sm text-ink-400 mt-3">{t('section.note')}</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <a
              href={trialHref}
              className="inline-flex items-center justify-center gap-2 bg-accent-400 text-ink-950 px-6 py-3 rounded-xl font-bold hover:bg-accent-300 transition-colors"
            >
              {t('inline.cta')}
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={`tel:${DEMO_PHONE_TEL}`}
              className="inline-flex items-center justify-center gap-2 bg-white/5 border border-white/15 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" />
              {t('inline.call', { phone: DEMO_PHONE_DISPLAY })}
            </a>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <section id="lydeksempel" className={`relative py-20 md:py-28 bg-ink-950 overflow-hidden scroll-mt-20 ${className}`}>
      {schema}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] bg-[length:32px_32px]" />
      <div className="absolute -top-32 -left-24 w-[520px] h-[520px] bg-brand-600/25 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 right-0 w-[480px] h-[480px] bg-accent-500/10 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/5 text-accent-300 px-4 py-2 rounded-full text-sm font-semibold border border-white/10 mb-6">
            <Headphones className="w-4 h-4" />
            {t('section.badge')}
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 tracking-tight leading-tight">
            {t('section.title')}
          </h2>
          <p className="text-lg text-ink-300 leading-relaxed mb-8">{t('section.text')}</p>
          <ul className="space-y-3 mb-10">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-ink-200">
                <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={trialHref}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-accent-400 text-ink-950 px-8 py-4 rounded-xl font-bold hover:bg-accent-300 transition-all shadow-xl"
            >
              {t('section.cta')}
              <ArrowRight className="w-5 h-5" />
            </a>
            <a
              href={`tel:${DEMO_PHONE_TEL}`}
              className="inline-flex items-center justify-center gap-2 bg-white/5 border border-white/15 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-all"
            >
              <Phone className="w-5 h-5" />
              {t('section.call', { phone: DEMO_PHONE_DISPLAY })}
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-br from-brand-600/30 to-accent-500/10 rounded-[2rem] blur-2xl" />
          <div className="relative">
            <AudioPlayer dark initialTrack={track} />
            <p className="text-sm text-ink-400 mt-3">{t('section.note')}</p>
            <div className="grid grid-cols-3 gap-3 mt-4 text-center">
              {[
                [String(minutes), t('stats.duration')],
                [String(AVAILABLE.length), t('stats.language')],
                ['24/7', t('stats.availability')],
              ].map(([value, label]) => (
                <div key={label} className="bg-white/5 border border-white/10 rounded-2xl py-4 px-2">
                  <div className="text-xl sm:text-2xl font-bold text-white">{value}</div>
                  <div className="text-xs text-ink-400 mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
