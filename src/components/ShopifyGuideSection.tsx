import { useTranslation } from 'react-i18next';
import { ArrowRight, PackageSearch, PlugZap, ShieldCheck, ShoppingBag } from 'lucide-react';
import PageLink from './PageLink';
import GuideVideo from './GuideVideo';
import { useVideoLanguage } from '../utils/videoLanguage';
import type { NavigatePage } from '../types/navigation';

// The Shopify integration in three steps next to the Shopify & webshop guide
// video from /videoer. The video follows the page language like the other
// videos. Shopify is connected read-only: the assistant answers about products,
// stock and orders, the customer still buys in the shop.

const STEP_ICONS = [PlugZap, ShoppingBag, PackageSearch];

export default function ShopifyGuideSection({ onNavigate, showShopifyLink = true, className = '' }: { onNavigate: (page: NavigatePage) => void; showShopifyLink?: boolean; className?: string }) {
  const { t } = useTranslation('shopifyGuide');
  const [lang] = useVideoLanguage();
  const steps = t('steps', { returnObjects: true }) as { title: string; text: string }[];

  return (
    <section className={`relative overflow-hidden bg-ink-950 py-20 md:py-28 text-white ${className}`}>
      <div aria-hidden className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-brand-200">
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {t('badge')}
          </span>
          <h2 className="mt-5 text-3xl md:text-4xl font-bold tracking-tight leading-tight">
            {t('title')}{' '}
            <span className="bg-gradient-to-r from-brand-300 to-emerald-300 bg-clip-text text-transparent">{t('highlight')}</span>
          </h2>
          <p className="mt-4 text-lg text-ink-200 leading-relaxed">{t('subtitle')}</p>
          <ol className="mt-8 space-y-5">
            {steps.map((step, i) => {
              const Icon = STEP_ICONS[i] ?? PlugZap;
              return (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                    <Icon className="h-5 w-5 text-brand-200" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{i + 1}. {step.title}</h3>
                    <p className="mt-1 text-ink-300 leading-relaxed">{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 flex items-start gap-2 text-sm text-ink-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
            {t('readOnly')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {showShopifyLink && (
              <PageLink page="shopify" onClick={() => onNavigate('shopify')} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-ink-900 hover:bg-brand-50 transition-colors">
                {t('ctaShopify')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </PageLink>
            )}
            <PageLink page="videos" onClick={() => onNavigate('videos')} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 font-semibold text-white hover:bg-white/10 transition-colors">
              {t('ctaVideos')}
            </PageLink>
          </div>
        </div>
        <div>
          <div className="rounded-2xl bg-white/5 p-2 ring-1 ring-white/10 shadow-2xl shadow-brand-950/50">
            <GuideVideo slug="shopify-webshop" seconds={39} lang={lang} title={t('videoTitle')} playLabel={t('play')} />
          </div>
          <p className="mt-3 text-center text-sm text-ink-400">{t('videoNote')}</p>
        </div>
      </div>
    </section>
  );
}
