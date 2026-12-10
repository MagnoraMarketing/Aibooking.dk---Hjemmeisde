import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SupportedLanguage } from '../i18n/config';

// The site's videos have one recording per language, including Portuguese,
// which has no site of its own: visitors whose browser prefers Portuguese get
// that version on the English pages.
export type VideoLanguage = SupportedLanguage | 'pt';

export const VIDEO_LANGUAGES: { lang: VideoLanguage; label: string }[] = [
  { lang: 'da', label: 'Dansk' },
  { lang: 'en', label: 'English' },
  { lang: 'es', label: 'Español' },
  { lang: 'de', label: 'Deutsch' },
  { lang: 'fr', label: 'Français' },
  { lang: 'pt', label: 'Português' },
];

export function usePageLanguage(): SupportedLanguage {
  const { i18n } = useTranslation();
  return (i18n.resolvedLanguage || i18n.language) as SupportedLanguage;
}

// The video follows the page language. The browser language is only read
// after the first render (pages are prerendered), and only changes the choice
// on English pages, for Portuguese-speaking visitors.
export function useVideoLanguage(): [VideoLanguage, (lang: VideoLanguage) => void] {
  const pageLang = usePageLanguage();
  const [lang, setLang] = useState<VideoLanguage>(pageLang);
  useEffect(() => {
    const browser = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
    setLang(pageLang === 'en' && browser.startsWith('pt') ? 'pt' : pageLang);
  }, [pageLang]);
  return [lang, setLang];
}
