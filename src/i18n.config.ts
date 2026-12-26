import arLB from '@assets/i18n/ar-LB.json';
import deDE from '@assets/i18n/de-DE.json';
import enUS from '@assets/i18n/en-US.json';
import enUwU from '@assets/i18n/en-UwU.json';
import frFR from '@assets/i18n/fr-FR.json';
import { createI18n } from 'vue-i18n';

/**
 * Base i18n schema template (derived from {@linkcode enUS en-US} file)
 */
type IntlSchema = typeof enUS;

/**
 * Languages supported by the application
 */
export const I18N_SUPPORTED_LANGS = ['en', 'en-US', 'en-UwU', 'fr', 'fr-FR', 'de', 'de-DE', 'ar', 'ar-LB'] as const;

/**
 * Languages that require a right-to-left presentation (e.g. Arabic, Hebrew, Urdu)
 */
export const I18N_RTL_LANGS: string[] = ['fr', 'fr-FR'];

/**
 * String literal type derived from {@linkcode I18N_SUPPORTED_LANGS}
 * @see https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions
 */
type IntlSupportedLangs = (typeof I18N_SUPPORTED_LANGS)[number];

export const i18n = createI18n<[IntlSchema], IntlSupportedLangs>({
  legacy: false,
  fallbackLocale: 'en-US',
  warnHtmlMessage: false,
  messages: {
    en: enUS,
    'en-US': enUS,
    'en-UwU': enUwU,

    fr: frFR,
    'fr-FR': frFR,

    de: deDE,
    'de-DE': deDE,

    ar: arLB,
    'ar-LB': arLB,
  },
});
