import { essaysEn } from './en';
import { essaysHe } from './he';
import { essaysEs } from './es';
import { essaysFr } from './fr';
import { essaysRu } from './ru';
import { essaysPt } from './pt';
import { essaysYi } from './yi';

const ESSAYS_BY_LANG = {
  en: essaysEn,
  he: essaysHe,
  es: essaysEs,
  fr: essaysFr,
  ru: essaysRu,
  pt: essaysPt,
  yi: essaysYi,
};

export function getEssays(lang) {
  return ESSAYS_BY_LANG[lang] || essaysEn;
}
