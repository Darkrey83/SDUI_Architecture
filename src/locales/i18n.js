import ReactNative from 'react-native';
import * as RNLocalize from "react-native-localize";
import { I18n } from "i18n-js";
import * as varProvider from '../utils/VarProvider';

const i18n = new I18n();
// Import all locales
import en from './en.json';
import zh from './zh.json';
import es from './es.json';
import ja from './ja.json';
import ru from './ru.json';
import tr from './tr.json';


const locales = RNLocalize.getLocales();
// console.log(locales)

// To get the current locale of a mobile device
if (Array.isArray(locales)) {
  i18n.locale = locales[0].languageTag;
  varProvider.locale = locales[0];
}

// Should the app fallback to English if user locale doesn't exists
i18n.enableFallback = true;

// Define the supported translations
i18n.translations = {
  en,
  zh,
  es,
  ja,
  ru,
  tr
};

const currentLocale = i18n.locale;

// Is it a RTL language?
export const isRTL = currentLocale.indexOf('he') === 0 || currentLocale.indexOf('ar') === 0;

// Allow RTL alignment in RTL languages
ReactNative.I18nManager.allowRTL(isRTL);

// The method we'll use instead of a regular string
export function translate(name, params = {}) {
  return i18n.t(name, params);
};

export default I18n;