import { useTranslation } from 'react-i18next';
import Hero from '../components/Hero';
import SavingsCalculator from '../components/SavingsCalculator';
import HowItWorks from '../components/HowItWorks';
import ReceptionistShowcase from '../components/ReceptionistShowcase';
import Features from '../components/Features';
import DashboardShowcase from '../components/DashboardShowcase';
import QuoteStarter from '../components/QuoteStarter';
import CTA from '../components/CTA';
import BookingAudioDemo from '../components/BookingAudioDemo';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import RelatedGuides from '../components/RelatedGuides';
import AppQrSection from '../components/AppQrSection';
import SEO from '../components/SEO';
import WidgetCapabilitiesSEO from '../components/WidgetCapabilitiesSEO';
import FAQ from '../components/FAQ';
import { homeFAQs } from '../content/faq';
import { softwareApplicationSchema } from '../utils/structuredData';
import type { SupportedLanguage } from '../i18n/config';
import { localizedUrl } from '../utils/localePaths';
import type { NavigatePage } from '../types/navigation';
import PhoneAnsweringSEO from '../components/PhoneAnsweringSEO';
import ConceptVideo from '../components/ConceptVideo';
import ShopifyGuideSection from '../components/ShopifyGuideSection';

interface HomePageProps {
  onNavigate: (page: NavigatePage) => void;
}

function HomePage({ onNavigate }: HomePageProps) {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || i18n.language) as SupportedLanguage;
  // Organization and WebSite are site-wide in index.html; only add what's
  // specific to the home page so the entities aren't declared twice.
  // Danish visitors see DKK prices, everyone else EUR (see utils/currency).
  const structuredData = softwareApplicationSchema(
    localizedUrl(lang, '/'),
    t('footer.free_trial'),
    lang === 'da' ? 'DKK' : 'EUR'
  );

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={t('seo.title')}
        description={t('seo.description')}
        keywords={t('seo.keywords')}
        canonical={localizedUrl(lang, '/')}
        structuredData={structuredData}
        path="/"
      />
      <Navigation onNavigate={onNavigate} transparent />
      <Hero />
      <ConceptVideo pagePath="/" className="border-t border-white/10" />
      <BookingAudioDemo className="border-t border-white/10" />
      <QuoteStarter />
      <SavingsCalculator />
      <HowItWorks />
      <ReceptionistShowcase onNavigate={onNavigate} />
      <Features />
      <DashboardShowcase variant="frisor" alternatives={['ecommerce']} className="py-20 md:py-28 bg-ink-50/60" />
      <ShopifyGuideSection onNavigate={onNavigate} />
      <CTA />
      <RelatedGuides slugs={['ai-reception-virtuel-receptionist', 'hvad-koster-en-ai-receptionist', 'ai-receptionist-vs-telefonpasning', 'hvordan-lyder-en-dansk-ai-receptionist', 'komplet-ai-automatisering-widget-telefon-booking', 'nyeste-ai-teknologi-2026']} />
      <PhoneAnsweringSEO variant="pages.home" />
      <FAQ items={homeFAQs} />
      <WidgetCapabilitiesSEO />
      <AppQrSection />
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

export default HomePage;
