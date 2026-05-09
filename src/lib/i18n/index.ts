import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import id from "./locales/id.json";
import en from "./locales/en.json";
import { useLocaleStore } from "@/stores/useLocaleStore";

i18n.use(initReactI18next).init({
  resources: {
    id: { translation: id },
    en: { translation: en },
  },
  lng: useLocaleStore.getState().locale,
  fallbackLng: "id",
  interpolation: { escapeValue: false },
  compatibilityJSON: "v4",
});

useLocaleStore.subscribe((state) => {
  i18n.changeLanguage(state.locale);
});

export default i18n;
