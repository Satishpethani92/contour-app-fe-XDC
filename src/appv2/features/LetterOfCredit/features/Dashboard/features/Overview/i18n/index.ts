import { Language } from 'src/appv2/i18n';
import enUs from './en-US.json';
import zhHk from './zh-HK.json';
import zhCn from './zh-CN.json';

export * from 'src/appv2/i18n';

export const translations = {
  [Language.EnUs]: enUs,
  [Language.ZhHk]: zhHk,
  [Language.ZhCn]: zhCn
};
