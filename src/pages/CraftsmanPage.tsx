import { useTranslation } from 'react-i18next';
import Navigation from '../components/Navigation';
import PageHero from '../components/PageHero';
import Footer from '../components/Footer';
import RelatedGuides from '../components/RelatedGuides';
import AppQrSection from '../components/AppQrSection';
import FAQ from '../components/FAQ';
import { craftsmanFAQs } from '../content/faq';
import SEO from '../components/SEO';
import WidgetCapabilitiesSEO from '../components/WidgetCapabilitiesSEO';
import { createBreadcrumbSchema } from '../utils/structuredData';
import { TrendingUp, Clock, Phone, Users, CheckCircle, Wrench } from 'lucide-react';
import type { SupportedLanguage } from '../i18n/config';
import { buildLocalizedPath, localizedUrl } from '../utils/localePaths';
import IndustryScenario from '../components/industries/IndustryScenario';
import IndustryIntegrations from '../components/industries/IndustryIntegrations';
import QuoteStarter from '../components/QuoteStarter';
import IndustryTrialBanner from '../components/industries/IndustryTrialBanner';
import DashboardShowcase from '../components/DashboardShowcase';
import BookingAudioDemo from '../components/BookingAudioDemo';
import type { NavigatePage } from '../types/navigation';
import PhoneAnsweringSEO from '../components/PhoneAnsweringSEO';
import ConceptVideo from '../components/ConceptVideo';

interface CraftsmanPageProps {
  onNavigate: (page: NavigatePage) => void;
}

interface TitleDescription { title: string; description: string }
interface StatItem { value: string; label: string }

function CraftsmanPage({ onNavigate }: CraftsmanPageProps) {
  const { t, i18n } = useTranslation('craftsmanPage');
  const lang = (i18n.resolvedLanguage || i18n.language) as SupportedLanguage;
  const contactHref = buildLocalizedPath(lang, '/kontakt');

  const breadcrumbData = createBreadcrumbSchema([
    { name: t('breadcrumb.home'), url: localizedUrl(lang, '/') },
    { name: t('breadcrumb.industries'), url: localizedUrl(lang, '/brancher') },
    { name: t('breadcrumb.craftsman'), url: localizedUrl(lang, '/haandvaerker') },
  ]);

  const benefits = t('benefits', { returnObjects: true }) as TitleDescription[];
  const stats = t('stats', { returnObjects: true }) as StatItem[];
  const statIcons = [TrendingUp, Clock, Phone, Users];
  const tradeItems = t('trades.items', { returnObjects: true }) as string[];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={t('seo.title')}
        description={t('seo.description')}
        keywords={t('seo.keywords')}
        canonical={localizedUrl(lang, '/haandvaerker')}
        path="/haandvaerker"
        structuredData={breadcrumbData}
      />
      <Navigation onNavigate={onNavigate} transparent />

      <PageHero badge={t('hero.badge')} title={t('hero.title')} subtitle={t('hero.subtitle')} />

      {/* Real recorded example call (Danish only), right below the hero */}
      <BookingAudioDemo className="border-t border-white/10" />

      <ConceptVideo pagePath="/haandvaerker" className="border-t border-white/10" />

      <DashboardShowcase variant="craftsman" className="py-20 md:py-28 bg-white" />

      {/* Worked example, right up top so visitors immediately see how it plays out */}
      <IndustryScenario industry="craftsman" />

      <section className="py-16 bg-gradient-to-br from-orange-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-ink-200 mb-16">
            <h2 className="text-3xl font-bold text-ink-900 mb-6">{t('solution.title')}</h2>
            <p className="text-lg text-ink-600 leading-relaxed mb-8">
              {t('solution.description')}
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-orange-600" />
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
                <div key={index} className="bg-gradient-to-br from-orange-50 to-white p-8 rounded-3xl text-center border border-orange-100">
                  <Icon className="w-10 h-10 text-orange-600 mx-auto mb-4" />
                  <div className="text-4xl font-bold text-ink-900 mb-2">{stat.value}</div>
                  <div className="text-ink-600 font-semibold">{stat.label}</div>
                </div>
              );
            })}
          </div>

          <div className="bg-gradient-to-br from-ink-900 to-orange-900 rounded-3xl p-12 text-white text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              {t('trades.title')}
            </h2>
            <div className="grid md:grid-cols-6 gap-4 mb-8">
              {tradeItems.map((trade, index) => (
                <div key={index} className="bg-white/10 backdrop-blur rounded-2xl p-4">
                  <Wrench className="w-8 h-8 mx-auto mb-2" />
                  <p className="font-semibold">{trade}</p>
                </div>
              ))}
            </div>
            <a
              href={contactHref}
              className="bg-white text-orange-900 px-10 py-5 rounded-2xl font-bold text-xl hover:bg-orange-50 transition-all shadow-2xl inline-block"
            >
              {t('trades.cta')}
            </a>
          </div>

          <IndustryIntegrations industry="craftsman" />
        </div>
      </section>

      <QuoteStarter industry="craftsman" />

      <IndustryTrialBanner industry="craftsman" />

      <section className="py-20 bg-gradient-to-br from-orange-900 to-ink-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {t('finalCta.title')}
          </h2>
          <p className="text-xl text-orange-100 mb-10 max-w-2xl mx-auto">
            {t('finalCta.subtitle')}
          </p>
          <a
            href={contactHref}
            className="bg-white text-orange-900 px-12 py-6 rounded-2xl font-bold text-xl hover:bg-orange-50 transition-all shadow-2xl inline-block"
          >
            {t('finalCta.button')}
          </a>
        </div>
      </section>

      <RelatedGuides slugs={['ai-telefonassistent-haandvaerker', 'ai-receptionist-viderestilling-til-menneske', 'sma-virksomheder-telefon-tid-penge']} />
      <PhoneAnsweringSEO variant="pages.craftsman" />
      <FAQ items={craftsmanFAQs} />
      <WidgetCapabilitiesSEO />
      <AppQrSection />
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

export default CraftsmanPage;
