import { essaysEn } from './en';
import { essaysHe } from './he';
import { essaysEs } from './es';

const ESSAYS_BY_LANG = {
  en: essaysEn,
  he: essaysHe,
  es: essaysEs,
};

export function getEssays(lang) {
  return ESSAYS_BY_LANG[lang] || essaysEn;
}
