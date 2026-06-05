import { Values } from 'src/types';

export const Language = {
  EnUs: 'en-US',
  ZhHk: 'zh-HK',
  ZhCn: 'zh-CN'
} as const;

export type ApplicationLanguage = Values<typeof Language>;
export type ResourceContent = Record<string, string>;
export type Resource = Record<ApplicationLanguage, ResourceContent>;
