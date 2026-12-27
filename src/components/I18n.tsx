"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LANG, getDict, type Dict, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>(DEFAULT_LANG);

/** Gives client components (dialogs, the terminal) the page's language. Server components get `lang` as a prop. */
export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

export function useT(): Dict {
  return getDict(useLang());
}
