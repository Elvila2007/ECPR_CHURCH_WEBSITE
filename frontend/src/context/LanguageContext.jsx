import { createContext, useContext, useEffect } from 'react';
import { translations, uiTranslations } from '../utils/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const lang = 'en';

  useEffect(() => {
    document.documentElement.lang = 'en';
    localStorage.setItem('ecpr_lang', 'en');
  }, []);

  const changeLang = () => {};

  const t = (key) => {
    if (key == null) return '';
    const k = String(key);
    return uiTranslations.en?.[k] ?? translations.en?.[k] ?? k;
  };

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
