import React, { createContext, useContext, useState, ReactNode } from "react";
import { translations, Lang, TranslationKey } from "../i18n/translations";

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => translations.en[key] as string,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    return (localStorage.getItem("namaste_lang") as Lang) || "en";
  });

  const handleSetLang = (newLang: Lang) => {
    localStorage.setItem("namaste_lang", newLang);
    setLang(newLang);
  };

  const t = (key: TranslationKey): string => {
    return (translations[lang][key] as string) ?? (translations.en[key] as string) ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang: handleSetLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
