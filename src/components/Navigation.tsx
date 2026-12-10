import { useState, useRef, useEffect } from 'react';
import { Phone, Plug, Building2, ChevronDown, Stethoscope, Wrench, Briefcase, ShoppingCart, ShoppingBag, Scissors, UtensilsCrossed, MessageSquare, Users, Globe, Menu, X, LogIn, Home, Newspaper, Clapperboard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { splitLocalizedPath, currentPageIn } from '../utils/localePaths';
import { SupportedLanguage } from '../i18n/config';
import type { NavigatePage } from '../types/navigation';
import { LOGIN_URL, SIGNUP_URL } from '../utils/backend';
import PageLink from './PageLink';
import { currentPathname } from '../utils/currentPath';
import { rememberLanguageChoice } from '../utils/languagePreference';

interface NavigationProps {
  onNavigate: (page: NavigatePage) => void;
  // Set on pages whose hero is a full-bleed dark section (Home, Widget) so
  // the nav starts see-through with light text over it, then turns into
  // the normal solid white bar once the user scrolls past the hero. Pages
  // without a dark hero never pass this and keep the always-solid nav.
  transparent?: boolean;
}

function Navigation({ onNavigate, transparent = false }: NavigationProps) {
  const { t, i18n } = useTranslation();
  const [isIndustriesOpen, setIsIndustriesOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mobileIndustriesOpen, setMobileIndustriesOpen] = useState(false);
  const [mobileContactOpen, setMobileContactOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const contactDropdownRef = useRef<HTMLDivElement>(null);
  const languageDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!transparent) return;
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [transparent]);

  const solid = !transparent || isScrolled;
  // whitespace-nowrap: the desktop bar is tight enough that a two-word label
  // would otherwise wrap mid-item and push the whole row out of alignment.
  const navLinkClass = `${solid ? 'text-ink-600 hover:text-brand-600' : 'text-white/90 hover:text-white'} transition-all font-medium text-sm whitespace-nowrap`;
  const navLinkClassFlex = `flex items-center space-x-2 ${navLinkClass}`;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsIndustriesOpen(false);
      }
      if (contactDropdownRef.current && !contactDropdownRef.current.contains(event.target as Node)) {
        setIsContactOpen(false);
      }
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target as Node)) {
        setIsLanguageOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileOpen]);

  const changeLanguage = (lng: SupportedLanguage) => {
    rememberLanguageChoice();
    i18n.changeLanguage(lng);
    window.history.pushState({}, '', currentPageIn(lng));
    setIsLanguageOpen(false);
  };

  // Real links to this page in each language, so they open in a new tab and
  // crawlers can follow them; a normal click switches in place.
  const languageHref = (lng: SupportedLanguage) => currentPageIn(lng);

  const languageLabel: Record<SupportedLanguage, string> = { da: 'DA', en: 'EN', es: 'ES', de: 'DE', fr: 'FR' };

  const handleMobileNavigate = (page: Parameters<NavigationProps['onNavigate']>[0]) => {
    onNavigate(page);
    setIsMobileOpen(false);
  };

  const industries = [
    { name: t('nav.industries_menu.healthcare.name'), page: 'healthcare' as const, icon: Stethoscope, description: t('nav.industries_menu.healthcare.description') },
    { name: t('nav.industries_menu.craftsman.name'), page: 'craftsman' as const, icon: Wrench, description: t('nav.industries_menu.craftsman.description') },
    { name: t('nav.industries_menu.salon.name'), page: 'salon' as const, icon: Scissors, description: t('nav.industries_menu.salon.description') },
    { name: t('nav.industries_menu.restaurant.name'), page: 'restaurant' as const, icon: UtensilsCrossed, description: t('nav.industries_menu.restaurant.description') },
    { name: t('nav.industries_menu.office.name'), page: 'office' as const, icon: Briefcase, description: t('nav.industries_menu.office.description') },
    { name: t('nav.industries_menu.ecommerce.name'), page: 'ecommerce' as const, icon: ShoppingCart, description: t('nav.industries_menu.ecommerce.description') },
    { name: t('nav.industries_menu.shopify.name'), page: 'shopify' as const, icon: ShoppingBag, description: t('nav.industries_menu.shopify.description') },
  ];

  // Read once per mount rather than tracked in state — a page switch
  // remounts Navigation fresh (App swaps which top-level page renders), so
  // this is already correct without a popstate listener.
  const currentPath = splitLocalizedPath(currentPathname()).path.replace(/\/$/, '') || '/';
  const isHomeActive = currentPath === '/';
  const isIndustriesActive = currentPath === '/brancher' || ['/klinik', '/haandvaerker', '/frisoer', '/kontor', '/webshop', '/shopify', '/restaurant'].includes(currentPath);
  const isBlogActive = currentPath === '/blog' || currentPath.startsWith('/blog/');
  const isContactActive = currentPath === '/kontakt';
  const tabClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-1 transition-colors ${active ? 'text-brand-600' : 'text-ink-500 hover:text-brand-600'}`;

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${solid ? 'bg-white/90 backdrop-blur-xl border-b border-ink-200/50 shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <PageLink page="home" onClick={() => onNavigate('home')} className="flex items-center space-x-3 flex-shrink-0 mr-3 2xl:mr-4" aria-label="Aibooking.dk">
              <div className="w-11 h-11 bg-gradient-to-br from-brand-600 via-brand-600 to-brand-700 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/20">
                <Phone className="w-6 h-6 text-white" />
              </div>
              <span className={`text-2xl font-bold tracking-tight transition-colors whitespace-nowrap ${solid ? 'text-ink-900' : 'text-white'}`}>Aibooking.dk</span>
            </PageLink>

            {/* Desktop menu */}
            <div className="hidden xl:flex items-center gap-x-3 2xl:gap-x-5">
              {/* Below 2xl the logo is the home link, to leave room for the menu. */}
              <PageLink page="home"
                onClick={() => onNavigate('home')}
                className={`hidden 2xl:inline ${navLinkClass}`}
              >
                {t('nav.home')}
              </PageLink>
              <PageLink page="features"
                onClick={() => onNavigate('features')}
                className={navLinkClass}
              >
                {t('nav.benefits')}
              </PageLink>
              <PageLink page="widget"
                onClick={() => onNavigate('widget')}
                className={navLinkClass}
              >
                {t('nav.widget')}
              </PageLink>
              <PageLink page="inbound-outbound"
                onClick={() => onNavigate('inbound-outbound')}
                className={navLinkClass}
              >
                {t('nav.inbound_outbound')}
              </PageLink>
              <PageLink page="quote" onClick={() => onNavigate('quote')} className={navLinkClass}>
                {t('nav.pricing')}
              </PageLink>
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsIndustriesOpen(!isIndustriesOpen)}
                  className={navLinkClassFlex}
                >
                  <Building2 className="w-4 h-4" />
                  <span>{t('nav.industries')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isIndustriesOpen ? 'rotate-180' : ''}`} />
                </button>

                {isIndustriesOpen && (
                  <div className="absolute top-full left-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-ink-200/60 py-2 z-50">
                    {industries.map((industry, index) => {
                      const Icon = industry.icon;
                      return (
                        <PageLink page={industry.page}
                          key={index}
                          onClick={() => { onNavigate(industry.page); setIsIndustriesOpen(false); }}
                          className="w-full flex items-start space-x-4 px-5 py-3.5 hover:bg-ink-50/80 transition-all text-left"
                        >
                          <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-brand-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="text-ink-900 font-semibold mb-0.5 text-[15px]">{industry.name}</div>
                            <div className="text-sm text-ink-500">{industry.description}</div>
                          </div>
                        </PageLink>
                      );
                    })}
                    <div className="border-t border-ink-100 mt-2 pt-2 px-5">
                      <PageLink page="industries"
                        onClick={() => { onNavigate('industries'); setIsIndustriesOpen(false); }}
                        className="text-sm text-brand-600 hover:text-brand-700 font-semibold transition-colors"
                      >
                        {t('nav.see_all_industries')}
                      </PageLink>
                    </div>
                  </div>
                )}
              </div>
              <PageLink page="integrations"
                onClick={() => onNavigate('integrations')}
                className={navLinkClassFlex}
              >
                <Plug className="w-4 h-4 hidden 2xl:block" />
                <span>{t('nav.integrations')}</span>
              </PageLink>
              <PageLink page="blog"
                onClick={() => onNavigate('blog')}
                className={navLinkClassFlex}
              >
                <Newspaper className="w-4 h-4 hidden 2xl:block" />
                <span>{t('nav.blog')}</span>
              </PageLink>
              <PageLink page="videos"
                onClick={() => onNavigate('videos')}
                className={navLinkClassFlex}
              >
                <Clapperboard className="w-4 h-4 hidden 2xl:block" />
                <span>{t('nav.videos')}</span>
              </PageLink>
              <div className="relative" ref={contactDropdownRef}>
                <button
                  onClick={() => setIsContactOpen(!isContactOpen)}
                  className={navLinkClassFlex}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t('nav.contact')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isContactOpen ? 'rotate-180' : ''}`} />
                </button>

                {isContactOpen && (
                  <div className="absolute top-full right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-ink-200/60 py-2 z-50">
                    <PageLink page="contact"
                      onClick={() => { onNavigate('contact'); setIsContactOpen(false); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <MessageSquare className="w-5 h-5 text-brand-600" />
                      <span className="text-ink-900 font-medium text-[15px]">
                        {t('nav.contact_us')}
                      </span>
                    </PageLink>
                    <PageLink page="about"
                      onClick={() => { onNavigate('about'); setIsContactOpen(false); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <Users className="w-5 h-5 text-brand-600" />
                      <span className="text-ink-900 font-medium text-[15px]">
                        {t('nav.about_us')}
                      </span>
                    </PageLink>
                  </div>
                )}
              </div>
              <div className="relative" ref={languageDropdownRef}>
                <button
                  onClick={() => setIsLanguageOpen(!isLanguageOpen)}
                  className={navLinkClassFlex}
                >
                  <Globe className="w-4 h-4" />
                  <span>{languageLabel[i18n.language as SupportedLanguage] || 'DA'}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isLanguageOpen ? 'rotate-180' : ''}`} />
                </button>

                {isLanguageOpen && (
                  <div className="absolute top-full right-0 mt-3 w-40 bg-white rounded-2xl shadow-xl border border-ink-200/60 py-2 z-50">
                    <a
                      href={languageHref('da')}
                      hrefLang="da"
                      onClick={(e) => { e.preventDefault(); changeLanguage('da'); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <span className="text-ink-900 font-medium text-[15px]">🇩🇰 Dansk</span>
                    </a>
                    <a
                      href={languageHref('en')}
                      hrefLang="en"
                      onClick={(e) => { e.preventDefault(); changeLanguage('en'); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <span className="text-ink-900 font-medium text-[15px]">🇬🇧 English</span>
                    </a>
                    <a
                      href={languageHref('es')}
                      hrefLang="es"
                      onClick={(e) => { e.preventDefault(); changeLanguage('es'); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <span className="text-ink-900 font-medium text-[15px]">🇪🇸 Español</span>
                    </a>
                    <a
                      href={languageHref('de')}
                      hrefLang="de"
                      onClick={(e) => { e.preventDefault(); changeLanguage('de'); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <span className="text-ink-900 font-medium text-[15px]">🇩🇪 Deutsch</span>
                    </a>
                    <a
                      href={languageHref('fr')}
                      hrefLang="fr"
                      onClick={(e) => { e.preventDefault(); changeLanguage('fr'); }}
                      className="w-full flex items-center space-x-3 px-5 py-3 hover:bg-ink-50/80 transition-all text-left"
                    >
                      <span className="text-ink-900 font-medium text-[15px]">🇫🇷 Français</span>
                    </a>
                  </div>
                )}
              </div>
              {/* The CTA beside this already points at signup, so returning
                  customers only need the way back in. */}
              <a
                href={LOGIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${navLinkClassFlex} flex-shrink-0`}
                aria-label={t('nav.login')}
                title={t('nav.login')}
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden 2xl:inline">{t('nav.login')}</span>
              </a>
              <a
                href={SIGNUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-brand-600 text-white px-4 2xl:px-5 py-2.5 rounded-xl hover:bg-brand-700 transition-all font-semibold shadow-sm hover:shadow-md transform hover:scale-[1.02] text-[15px] inline-block whitespace-nowrap flex-shrink-0"
              >
                {t('nav.book_demo')}
              </a>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className={`xl:hidden p-2 rounded-xl transition-colors ${solid ? 'text-ink-700 hover:bg-ink-100' : 'text-white hover:bg-white/10'}`}
              aria-label={t('nav.open_menu')}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity duration-300 xl:hidden ${isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* Mobile side drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-[300px] bg-white z-[70] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out xl:hidden ${isMobileOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 h-20 border-b border-ink-100 flex-shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-600 to-brand-700 rounded-xl flex items-center justify-center shadow-md">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-ink-900">Aibooking.dk</span>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-2 rounded-xl text-ink-500 hover:bg-ink-100 transition-colors"
            aria-label={t('nav.close_menu')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer nav items */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <PageLink page="home"
            onClick={() => handleMobileNavigate('home')}
            className="w-full flex items-center px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            {t('nav.home')}
          </PageLink>
          <PageLink page="features"
            onClick={() => handleMobileNavigate('features')}
            className="w-full flex items-center px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            {t('nav.benefits')}
          </PageLink>
          <PageLink page="widget"
            onClick={() => handleMobileNavigate('widget')}
            className="w-full flex items-center px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            {t('nav.widget')}
          </PageLink>
          <PageLink page="inbound-outbound"
            onClick={() => handleMobileNavigate('inbound-outbound')}
            className="w-full flex items-center px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            {t('nav.inbound_outbound')}
          </PageLink>
          <PageLink page="quote"
            onClick={() => handleMobileNavigate('quote')}
            className="w-full flex items-center px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            {t('nav.pricing')}
          </PageLink>

          {/* Industries accordion */}
          <button
            onClick={() => setMobileIndustriesOpen(!mobileIndustriesOpen)}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px]"
          >
            <span className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              {t('nav.industries')}
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileIndustriesOpen ? 'rotate-180' : ''}`} />
          </button>
          {mobileIndustriesOpen && (
            <div className="ml-3 mb-1 border-l-2 border-brand-100 pl-3 space-y-1">
              {industries.map((industry, index) => {
                const Icon = industry.icon;
                return (
                  <PageLink page={industry.page}
                    key={index}
                    onClick={() => handleMobileNavigate(industry.page)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-600 hover:bg-brand-50 hover:text-brand-600 transition-all text-left"
                  >
                    <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{industry.name}</div>
                      <div className="text-xs text-ink-400">{industry.description}</div>
                    </div>
                  </PageLink>
                );
              })}
              <PageLink page="industries"
                onClick={() => handleMobileNavigate('industries')}
                className="w-full px-3 py-2 text-sm text-brand-600 font-semibold hover:text-brand-700 transition-colors text-left block"
              >
                {t('nav.see_all_industries')}
              </PageLink>
            </div>
          )}

          <PageLink page="integrations"
            onClick={() => handleMobileNavigate('integrations')}
            className="w-full flex items-center gap-2 px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            <Plug className="w-4 h-4" />
            {t('nav.integrations')}
          </PageLink>
          <PageLink page="blog"
            onClick={() => handleMobileNavigate('blog')}
            className="w-full flex items-center gap-2 px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            <Newspaper className="w-4 h-4" />
            {t('nav.blog')}
          </PageLink>
          <PageLink page="videos"
            onClick={() => handleMobileNavigate('videos')}
            className="w-full flex items-center gap-2 px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px] text-left"
          >
            <Clapperboard className="w-4 h-4" />
            {t('nav.videos')}
          </PageLink>

          {/* Contact accordion */}
          <button
            onClick={() => setMobileContactOpen(!mobileContactOpen)}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-ink-700 hover:bg-ink-50 hover:text-brand-600 transition-all font-medium text-[15px]"
          >
            <span className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              {t('nav.contact')}
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileContactOpen ? 'rotate-180' : ''}`} />
          </button>
          {mobileContactOpen && (
            <div className="ml-3 mb-1 border-l-2 border-brand-100 pl-3 space-y-1">
              <PageLink page="contact"
                onClick={() => handleMobileNavigate('contact')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-600 hover:bg-brand-50 hover:text-brand-600 transition-all text-left"
              >
                <MessageSquare className="w-4 h-4 text-brand-600" />
                <span className="font-medium text-sm">{t('nav.contact_us')}</span>
              </PageLink>
              <PageLink page="about"
                onClick={() => handleMobileNavigate('about')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-600 hover:bg-brand-50 hover:text-brand-600 transition-all text-left"
              >
                <Users className="w-4 h-4 text-brand-600" />
                <span className="font-medium text-sm">{t('nav.about_us')}</span>
              </PageLink>
            </div>
          )}

          {/* Language */}
          <div className="mt-2 px-4 py-3 border-t border-ink-100">
            <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-2">{t('nav.language')}</p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={languageHref('da')}
                hrefLang="da"
                onClick={(e) => { e.preventDefault(); changeLanguage('da'); setIsMobileOpen(false); }}
                className={`block text-center py-2 rounded-lg text-sm font-medium transition-all ${i18n.language === 'da' ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700 hover:bg-ink-200'}`}
              >
                🇩🇰 Dansk
              </a>
              <a
                href={languageHref('en')}
                hrefLang="en"
                onClick={(e) => { e.preventDefault(); changeLanguage('en'); setIsMobileOpen(false); }}
                className={`block text-center py-2 rounded-lg text-sm font-medium transition-all ${i18n.language === 'en' ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700 hover:bg-ink-200'}`}
              >
                🇬🇧 English
              </a>
              <a
                href={languageHref('es')}
                hrefLang="es"
                onClick={(e) => { e.preventDefault(); changeLanguage('es'); setIsMobileOpen(false); }}
                className={`block text-center py-2 rounded-lg text-sm font-medium transition-all ${i18n.language === 'es' ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700 hover:bg-ink-200'}`}
              >
                🇪🇸 Español
              </a>
              <a
                href={languageHref('de')}
                hrefLang="de"
                onClick={(e) => { e.preventDefault(); changeLanguage('de'); setIsMobileOpen(false); }}
                className={`block text-center py-2 rounded-lg text-sm font-medium transition-all ${i18n.language === 'de' ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700 hover:bg-ink-200'}`}
              >
                🇩🇪 Deutsch
              </a>
              <a
                href={languageHref('fr')}
                hrefLang="fr"
                onClick={(e) => { e.preventDefault(); changeLanguage('fr'); setIsMobileOpen(false); }}
                className={`block text-center py-2 rounded-lg text-sm font-medium transition-all ${i18n.language === 'fr' ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700 hover:bg-ink-200'}`}
              >
                🇫🇷 Français
              </a>
            </div>
          </div>
        </div>

        {/* Drawer footer CTA */}
        <div className="px-4 py-5 border-t border-ink-100 flex-shrink-0 space-y-2.5">
          <a
            href={SIGNUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileOpen(false)}
            className="w-full flex items-center justify-center bg-brand-600 text-white py-3.5 rounded-xl hover:bg-brand-700 transition-all font-semibold text-[15px] shadow-md"
          >
            {t('nav.book_demo')}
          </a>
          <a
            href={LOGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileOpen(false)}
            className="w-full flex items-center justify-center gap-2 border border-ink-200 text-ink-700 py-3 rounded-xl hover:bg-ink-50 transition-all font-medium text-[15px]"
          >
            <LogIn className="w-4 h-4" />
            {t('nav.login')}
          </a>
        </div>
      </div>

      {/* Mobile app-style bottom tab bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 xl:hidden bg-white/95 backdrop-blur-xl border-t border-ink-200/70 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-5 h-16">
          <PageLink page="home" onClick={() => onNavigate('home')} className={tabClass(isHomeActive)}>
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-medium">{t('nav.home')}</span>
          </PageLink>
          <PageLink page="industries" onClick={() => onNavigate('industries')} className={tabClass(isIndustriesActive)}>
            <Building2 className="w-5 h-5" />
            <span className="text-[11px] font-medium">{t('nav.industries')}</span>
          </PageLink>
          <PageLink page="blog" onClick={() => onNavigate('blog')} className={tabClass(isBlogActive)}>
            <Newspaper className="w-5 h-5" />
            <span className="text-[11px] font-medium">{t('nav.blog')}</span>
          </PageLink>
          <PageLink page="contact" onClick={() => onNavigate('contact')} className={tabClass(isContactActive)}>
            <MessageSquare className="w-5 h-5" />
            <span className="text-[11px] font-medium">{t('nav.contact')}</span>
          </PageLink>
          <button onClick={() => setIsMobileOpen(true)} className={tabClass(false)} aria-label={t('nav.open_menu')}>
            <Menu className="w-5 h-5" />
            <span className="text-[11px] font-medium">{t('nav.menu')}</span>
          </button>
        </div>
      </nav>
    </>
  );
}

export default Navigation;
