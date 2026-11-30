import en from './en';
import hi from './hi';
import te from './te';

export const TRANSLATIONS = { en, hi, te };

export const SPEECH_LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English', native: 'English', speechLang: 'en-IN' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी', speechLang: 'hi-IN' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', speechLang: 'te-IN' },
];

export function translate(lang, key, params = {}) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  Object.entries(params).forEach(([k, v]) => {
    str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
  });
  return str;
}
