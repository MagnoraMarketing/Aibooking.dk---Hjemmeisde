import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Clock, Languages, ListChecks, Play, PlayCircle } from 'lucide-react';
import Navigation from '../components/Navigation';
import PageHero from '../components/PageHero';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import ConceptVideo from '../components/ConceptVideo';
import BookingAudioDemo from '../components/BookingAudioDemo';
import type { NavigatePage } from '../types/navigation';
import { localizedUrl, buildLocalizedPath } from '../utils/localePaths';
import { createBreadcrumbSchema } from '../utils/structuredData';
import { VIDEO_LANGUAGES, useVideoLanguage, type VideoLanguage } from '../utils/videoLanguage';

// Video page: the four-minute presentation plus one short guide per area of
// the dashboard. The guides have no sound; all text is on screen, so there
// is one recording per language. They show a fictional plumber with sample
// data, but the real dashboard labels.

interface VideosPageProps {
  onNavigate: (page: NavigatePage) => void;
}

interface GuideText { title: string; description: string; steps: string[] }

// Same order as `guides.items` in the videosPage translation files.
const GUIDES = [
  { slug: 'kom-i-gang', seconds: 37 },
  { slug: 'opret-agent', seconds: 47 },
  { slug: 'vidensbase', seconds: 37 },
  { slug: 'chat-widget', seconds: 39 },
  { slug: 'telefonagent', seconds: 40 },
  { slug: 'booking-kalender', seconds: 39 },
  { slug: 'shopify-webshop', seconds: 39 },
  { slug: 'samtaler-overblik', seconds: 38 },
];
const UPLOAD_DATE = '2026-12-10';
const PATH = '/videoer';

const guideSrc = (slug: string, lang: VideoLanguage) => `/video/guide/guide-${slug}-${lang}.mp4`;
const guidePoster = (slug: string, lang: VideoLanguage) => `/video/guide/guide-${slug}-${lang}.jpg`;
const formatDuration = (s: number) => `0:${String(s).padStart(2, '0')}`;

function GuideVideo({ slug, seconds, lang, title, playLabel }: { slug: string; seconds: number; lang: VideoLanguage; title: string; playLabel: string }) {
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

function VideosPage({ onNavigate }: VideosPageProps) {
  const { t, i18n } = useTranslation('videosPage');
  const pageLang = (i18n.resolvedLanguage || i18n.language) as 'da' | 'en' | 'es' | 'de' | 'fr';
  const [lang, setLang] = useVideoLanguage();
  const guides = t('guides.items', { returnObjects: true }) as GuideText[];
  const paragraphs = t('about.paragraphs', { returnObjects: true }) as string[];
  const pageUrl = localizedUrl(pageLang, PATH);

  const breadcrumb = createBreadcrumbSchema([
    { name: t('breadcrumb.home'), url: localizedUrl(pageLang, '/') },
    { name: t('breadcrumb.videos'), url: pageUrl },
  ]);
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('schema.listName'),
    itemListElement: GUIDES.map((guide, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'VideoObject',
        name: guides[i]?.title,
        description: t('schema.description', { title: guides[i]?.title, description: guides[i]?.description }),
        thumbnailUrl: [`https://www.aibooking.dk${guidePoster(guide.slug, pageLang)}`],
        contentUrl: `https://www.aibooking.dk${guideSrc(guide.slug, pageLang)}`,
        uploadDate: UPLOAD_DATE,
        duration: `PT${guide.seconds}S`,
        inLanguage: pageLang,
        url: `${pageUrl}#${guide.slug}`,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={t('seo.title')}
        description={t('seo.description')}
        keywords={t('seo.keywords')}
        canonical={pageUrl}
        path={PATH}
        structuredData={[breadcrumb, itemList]}
      />
      <Navigation onNavigate={onNavigate} transparent />

      <PageHero badge={t('hero.badge')} title={t('hero.title')} highlight={t('hero.highlight')} subtitle={t('hero.subtitle')} />

      <section id="guides" className="py-20 md:py-28 px-4 bg-ink-50/60 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-brand-50 text-brand-700 border border-brand-100">
              <ListChecks className="w-4 h-4" />
              {t('guides.badge')}
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-ink-900">{t('guides.title')}</h2>
            <p className="text-lg leading-relaxed text-ink-600">{t('guides.subtitle')}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-ink-600 mb-10">
            <span className="inline-flex items-center gap-1.5 mr-1">
              <Languages className="w-4 h-4" aria-hidden="true" />
              {t('guides.languageLabel')}
            </span>
            {VIDEO_LANGUAGES.map((option) => {
              const active = option.lang === lang;
              return (
                <button
                  key={option.lang}
                  type="button"
                  onClick={() => setLang(option.lang)}
                  aria-pressed={active}
                  lang={option.lang}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${active ? 'bg-brand-600 text-white border-brand-600' : 'border-ink-200 hover:bg-white'}`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <ol className="grid md:grid-cols-2 gap-8">
            {GUIDES.map((guide, i) => {
              const text = guides[i];
              if (!text) return null;
              return (
                <li key={guide.slug} id={guide.slug} className="bg-white rounded-2xl border border-ink-200/70 shadow-sm p-5 sm:p-6 scroll-mt-24">
                  <GuideVideo slug={guide.slug} seconds={guide.seconds} lang={lang} title={text.title} playLabel={t('guides.play')} />
                  <div className="mt-5 flex items-start gap-4">
                    <span className="shrink-0 w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center">{i + 1}</span>
                    <div>
                      <h3 className="text-xl font-bold text-ink-900">{text.title}</h3>
                      <p className="mt-1 text-ink-600 leading-relaxed">{text.description}</p>
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDuration(guide.seconds)} · {t('guides.stepsLabel')}
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-ink-700">
                        {text.steps.map((step) => (
                          <li key={step} className="flex gap-2">
                            <span className="text-brand-600 font-bold">✓</span>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <ConceptVideo pagePath={PATH} />

      <BookingAudioDemo className="border-t border-white/10" />

      <section className="py-20 md:py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-900 mb-6">{t('about.title')}</h2>
          <div className="space-y-4 text-lg text-ink-600 leading-relaxed">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a
            href={buildLocalizedPath(pageLang, '/proeveperiode')}
            className="mt-8 inline-flex items-center gap-2 bg-accent-400 text-ink-950 px-6 py-3 rounded-xl font-bold hover:bg-accent-300 transition-colors"
          >
            <PlayCircle className="w-5 h-5" />
            {t('about.cta')}
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}

export default VideosPage;
