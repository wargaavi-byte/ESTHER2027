import { essaysEn } from './en';
import { essaysHe } from './he';
import { essaysEs } from './es';
import { essaysFr } from './fr';
import { essaysRu } from './ru';

const ESSAYS_BY_LANG = {
  en: essaysEn,
  he: essaysHe,
  es: essaysEs,
  fr: essaysFr,
  ru: essaysRu,
};

export function getEssays(lang) {
  return ESSAYS_BY_LANG[lang] || essaysEn;
}
