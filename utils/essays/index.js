import { essaysEn } from './en';
import { essaysHe } from './he';
import { essaysYi } from './yi';
import { essaysEs } from './es';
import { essaysFr } from './fr';
import { essaysRu } from './ru';
import { essaysPt } from './pt';
import { essaysDe } from './de';
import { essaysIt } from './it';
import { essaysAr } from './ar';
import { essaysFa } from './fa';

const ESSAYS_BY_LANG = {
  en: essaysEn,
  he: essaysHe,
  yi: essaysYi,
  es: essaysEs,
  fr: essaysFr,
  ru: essaysRu,
  pt: essaysPt,
  de: essaysDe,
  it: essaysIt,
  ar: essaysAr,
  fa: essaysFa,
};

export function getEssays(lang) {
  return ESSAYS_BY_LANG[lang] || essaysEn;
}
