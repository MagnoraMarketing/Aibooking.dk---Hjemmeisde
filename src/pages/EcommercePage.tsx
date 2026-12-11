import { useTranslation } from 'react-i18next';
import Navigation from '../components/Navigation';
import BookingAudioDemo from '../components/BookingAudioDemo';
import PageHero from '../components/PageHero';
import Footer from '../components/Footer';
import RelatedGuides from '../components/RelatedGuides';
import AppQrSection from '../components/AppQrSection';
import FAQ from '../components/FAQ';
import { ecommerceFAQs } from '../content/faq';
import PageLink from '../components/PageLink';
import ShopifyGuideSection from '../components/ShopifyGuideSection';
import SEO from '../components/SEO';
import WidgetCapabilitiesSEO from '../components/WidgetCapabilitiesSEO';
import { createBreadcrumbSchema } from '../utils/structuredData';
import { Clock, Users, MessageSquare, CheckSquare, CheckCircle, ShoppingCart, Mic, Package, RefreshCw, ArrowRight, Calendar, Sparkles } from 'lucide-react';
import type { SupportedLanguage } from '../i18n/config';
import { buildLocalizedPath, localizedUrl } from '../utils/localePaths';
import IndustryScenario from '../components/industries/IndustryScenario';
import IndustryIntegrations from '../components/industries/IndustryIntegrations';
import QuoteStarter from '../components/QuoteStarter';
import IndustryTrialBanner from '../components/industries/IndustryTrialBanner';
import DashboardShowcase from '../components/DashboardShowcase';
import type { NavigatePage } from '../types/navigation';
import PhoneAnsweringSEO from '../components/PhoneAnsweringSEO';
import ConceptVideo from '../components/ConceptVideo';

// Danish-worded canonical path; SEO turns it into per-language hreflang URLs.
const PAGE_PATH = '/webshop';

interface EcommercePageProps {
  onNavigate: (page: NavigatePage) => void;
}

interface TitleDescription { title: string; description: string }
interface StatItem { value: string; label: string }
interface TitleDesc { title: string; desc: string }

function EcommercePage({ onNavigate }: EcommercePageProps) {
  const { t, i18n } = useTranslation('ecommercePage');
  const lang = (i18n.resolvedLanguage || i18n.language) as SupportedLanguage;
  const contactHref = buildLocalizedPath(lang, '/kontakt');

  // These have to match the router's real paths — the canonical and the
  // breadcrumb both used to point at /Hjemmeside/webshop and /industries,
  // neither of which the router serves.
  const breadcrumbData = createBreadcrumbSchema([
    { name: t('breadcrumb.home'), url: localizedUrl(lang, '/') },
    { name: t('breadcrumb.industries'), url: localizedUrl(lang, '/brancher') },
    { name: t('breadcrumb.ecommerce'), url: localizedUrl(lang, PAGE_PATH) },
  ]);

  const benefits = t('benefits', { returnObjects: true }) as TitleDescription[];

  const stats = t('stats', { returnObjects: true }) as StatItem[];
  const statIcons = [Clock, Users, MessageSquare, CheckSquare];

  const perfectForItems = t('perfectFor.items', { returnObjects: true }) as string[];

  const voiceWidgetCards = t('voiceWidget.cards', { returnObjects: true }) as TitleDesc[];
  const voiceWidgetIcons = [Package, RefreshCw, ShoppingCart];
  const widgetHref = buildLocalizedPath(lang, '/widget');

  const shopifyHighlightFeatures = t('shopifyHighlight.features', { returnObjects: true }) as TitleDesc[];
  const shopifyHighlightIcons = [ShoppingCart, Calendar];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={t('seo.title')}
        description={t('seo.description')}
        keywords={t('seo.keywords')}
        canonical={localizedUrl(lang, PAGE_PATH)}
        path={PAGE_PATH}
        structuredData={breadcrumbData}
      />
      <Navigation onNavigate={onNavigate} transparent />

      <PageHero badge={t('hero.badge')} title={t('hero.title')} subtitle={t('hero.subtitle')} secondaryCta={{ label: t('voiceWidget.cta'), href: '/widget' }} />

      {/* Real recorded example call (Danish only), right below the hero */}
      <BookingAudioDemo track="webshop" className="border-t border-white/10" />

      <ConceptVideo pagePath="/webshop" className="border-t border-white/10" />
      <ShopifyGuideSection onNavigate={onNavigate} className="border-t border-white/10" />

      <DashboardShowcase variant="ecommerce" className="py-20 md:py-28 bg-white" />

      {/* Worked example, right up top so visitors immediately see how it plays out */}
      <IndustryScenario industry="ecommerce" />

      {/* Shopify stores get their own page with the exact integration scope */}
      <section className="pb-4 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto bg-brand-50 border border-brand-100 rounded-3xl p-8 flex flex-col md:flex-row md:items-center gap-6">
          <ShoppingCart className="w-12 h-12 text-brand-600 flex-shrink-0" />
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-ink-900 mb-2">{t('shopifyPageLink.title')}</h2>
            <p className="text-ink-600 leading-relaxed">{t('shopifyPageLink.text')}</p>
          </div>
          <PageLink page="shopify" onClick={() => onNavigate('shopify')}
            className="inline-flex items-center gap-2 text-brand-700 font-semibold hover:text-brand-800 whitespace-nowrap">
            {t('shopifyPageLink.link')}
            <ArrowRight className="w-4 h-4" />
          </PageLink>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-brand-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-ink-200 mb-16">
            <h2 className="text-3xl font-bold text-ink-900 mb-6">{t('mainCard.title')}</h2>
            <p className="text-lg text-ink-600 leading-relaxed mb-8">
              {t('mainCard.description')}
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-brand-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-brand-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-ink-900 mb-2">{benefit.title}</h3>
                    <p className="text-ink-600">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => {
              const Icon = statIcons[index];
              return (
                <div key={index} className="bg-gradient-to-br from-brand-50 to-white p-8 rounded-3xl text-center border border-brand-100">
                  <Icon className="w-10 h-10 text-brand-600 mx-auto mb-4" />
                  <div className="text-4xl font-bold text-ink-900 mb-2">{stat.value}</div>
                  <div className="text-ink-600 font-semibold">{stat.label}</div>
                </div>
              );
            })}
          </div>

          {/* Voice widget for webshops – links through to the widget page */}
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-ink-200 mb-16">
            <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-2 rounded-full mb-6 border border-brand-100">
              <Mic className="w-4 h-4" />
              <span className="text-sm font-semibold">{t('voiceWidget.badge')}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-ink-900 mb-5">{t('voiceWidget.title')}</h2>
            <p className="text-lg text-ink-600 leading-relaxed mb-8 max-w-4xl">
              {t('voiceWidget.intro')}
            </p>
            <div className="grid md:grid-cols-3 gap-6 mb-10">
              {voiceWidgetCards.map((card, index) => {
                const Icon = voiceWidgetIcons[index] ?? Package;
                return (
                  <div key={index} className="flex items-start gap-4">
                    <div className="w-9 h-9 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-brand-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-ink-900 mb-1.5">{card.title}</h3>
                      <p className="text-ink-600 text-sm leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <a
              href={widgetHref}
              className="inline-flex items-center justify-center gap-2 bg-brand-600 text-white px-8 py-4 rounded-xl hover:bg-brand-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
            >
              {t('voiceWidget.cta')}
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>

          {/* New: Shopify + calendar integration highlight */}
          <div className="bg-gradient-to-br from-ink-900 to-brand-900 rounded-3xl p-8 md:p-12 text-white mb-16">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur text-white px-4 py-2 rounded-full mb-6 border border-white/20">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold">{t('shopifyHighlight.badge')}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{t('shopifyHighlight.title')}</h2>
            <p className="text-lg text-brand-100 leading-relaxed mb-8 max-w-3xl">{t('shopifyHighlight.subtitle')}</p>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {shopifyHighlightFeatures.map((feature, index) => {
                const Icon = shopifyHighlightIcons[index];
                return (
                  <div key={feature.title} className="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/10">
                    <Icon className="w-8 h-8 mb-4" />
                    <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                    <p className="text-brand-100 text-sm leading-relaxed">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
            <a
              href={widgetHref}
              className="inline-flex items-center gap-2 bg-white text-brand-900 px-6 py-3.5 rounded-xl font-semibold hover:bg-brand-50 transition-all"
            >
              {t('shopifyHighlight.cta')}
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="bg-gradient-to-br from-ink-900 to-brand-900 rounded-3xl p-12 text-white text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              {t('perfectFor.title')}
            </h2>
            <div className="grid md:grid-cols-5 gap-4 mb-8">
              {perfectForItems.map((item, index) => (
                <div key={index} className="bg-white/10 backdrop-blur rounded-2xl p-4">
                  <ShoppingCart className="w-8 h-8 mx-auto mb-2" />
                  <p className="font-semibold">{item}</p>
                </div>
              ))}
            </div>
            <a
              href={contactHref}
              className="bg-white text-brand-900 px-10 py-5 rounded-2xl font-bold text-xl hover:bg-brand-50 transition-all shadow-2xl inline-block"
            >
              {t('perfectFor.cta')}
            </a>
          </div>

          <IndustryIntegrations industry="ecommerce" />
        </div>
      </section>

      <QuoteStarter industry="ecommerce" />

      <IndustryTrialBanner industry="ecommerce" />

      <section className="py-20 bg-gradient-to-br from-brand-900 to-ink-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {t('ctaSection.title')}
          </h2>
          <p className="text-xl text-brand-100 mb-10 max-w-2xl mx-auto">
            {t('ctaSection.subtitle')}
          </p>
          <a
            href={contactHref}
            className="bg-white text-brand-900 px-12 py-6 rounded-2xl font-bold text-xl hover:bg-brand-50 transition-all shadow-2xl inline-block"
          >
            {t('ctaSection.button')}
          </a>
        </div>
      </section>

      <RelatedGuides slugs={['shopify-integration-ai-voice-indgaaende-opkald', 'widget-til-webshop', 'shopify-ai-automatisering']} />
      <PhoneAnsweringSEO variant="pages.ecommerce" />
      <FAQ items={ecommerceFAQs} />
      <WidgetCapabilitiesSEO />
      <AppQrSection />
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

export default EcommercePage;
