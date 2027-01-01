import React from 'react';
import { SITE_META } from '../data/content';

export type Language = 'fa' | 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  isEn: boolean;
}

const LanguageContext = React.createContext<LanguageContextType>({
  lang: 'fa',
  setLang: () => {},
  toggleLang: () => {},
  isEn: false,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode; initialLang?: Language }> = ({
  children,
  initialLang = 'fa',
}) => {
  // Initialize deterministically (matches the SSR-prerendered markup of the page
  // being hydrated: 'fa' for /, 'en' for /en/)
  const [lang, setLangState] = React.useState<Language>(initialLang);

  // Hydrate client-side preference safely after initial render.
  // Only on the default (fa) page: an explicit /en/ URL wins over the saved pref.
  React.useEffect(() => {
    if (initialLang !== 'fa') return;
    try {
      const saved = localStorage.getItem('app_lang');
      if (saved === 'en') {
        setLangState('en');
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('app_lang', newLang);
      } catch {
        // ignore
      }
    }
  };

  const toggleLang = () => {
    setLang(lang === 'fa' ? 'en' : 'fa');
  };

  React.useEffect(() => {
    document.documentElement.lang = lang === 'fa' ? 'fa' : 'en';
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    if (lang === 'en') {
      document.body.classList.add('lang-en');
      document.title = SITE_META.titleEn;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', SITE_META.descriptionEn);
      }
    } else {
      document.body.classList.remove('lang-en');
      document.title = SITE_META.titleFa;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', SITE_META.descriptionFa);
      }
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isEn: lang === 'en' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => React.useContext(LanguageContext);
