import { get } from 'lodash';

import { default_i18n } from '../enum';
import { $expose } from '../tools';

class TranslateService {
  constructor() {
    this.lang = {
      default: default_i18n
    };
    this.currentLang = 'default';
  }

  init = async () => {
    // Add new dictionary to this.lang
    // peace, love, live long and prosper
    return true;
  };

  use = (lang = 'default') => {
    if (this.lang[lang]) {
      this.currentLang = lang;
    }
  };

  set = (lang, dictionary = {}) => {
    if (lang) {
      this.lang[lang] = dictionary;
    }
    return this.default;
  };

  get = (key, params = {}) => {
    let translation = get(this.lang, `${this.currentLang}.${key}`);
    let default_translation = get(this.lang.default, key);
    const template = translation || default_translation || key;

    if (Object.keys(params).length === 0) {
      return template;
    } else {
      return Object.entries(params).reduce(
        (acc, [key, value]) =>
          acc.replace(new RegExp(`\\{${key}\\}`, 'g'), value),
        template
      );
    }
  };

  getOrNull = key => {
    const translation = get(this.lang, `${this.currentLang}.${key}`, null);
    const default_translation = get(this.lang.default, key, null);
    return translation || default_translation;
  };

  getTranslateByLang = (key, lang) => {
    if (!this.lang[lang]) {
      return get(this.lang.default, key, key);
    }
    return get(this.lang, `${lang}.${key}`, key);
  };

  lowercase = key => {
    const translation = this.get(key);
    return translation.toString().toLowerCase();
  };

  uppercase = key => {
    const translation = this.get(key);
    return translation.toString().toLowerCase();
  };

  /**
   * @description experimental function, it'll anaylysis the key and try to return a readable output if key cannot be found in dictionary
   * @example
   *      const key = `YOU_CANT_FIND_THIS_KEY`;
   *      p(translateService.get2(key))
   *      // "You cant find this key"
   * @memberof TranslateService
   */
  get2 = key => {
    let translation = get(this.lang, `${this.currentLang}.${key}`);
    let default_translation = get(this.lang.default, key);
    if (translation || default_translation) {
      return translation || default_translation;
    } else {
      let words = key.replace(/_+/g, '_').split('_');
      words = words.filter(word => !!word);
      words = words.map(word => word.toLowerCase());
      words = words.join(' ');
      words = words.charAt(0).toUpperCase() + words.substring(1);
      return words;
    }
  };

  translateWithNamespace = namespace => (key, params) =>
    this.get(`${namespace}.${key}`, params);
  translateOrNullWithNamespace = namespace => key =>
    this.getOrNull(`${namespace}.${key}`);
}

const translateService = new TranslateService();
const t = translateService.get;
$expose('translateService', translateService);
export { translateService, t };
