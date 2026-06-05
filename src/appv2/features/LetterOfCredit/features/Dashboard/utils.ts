import { Product } from 'src/types';

export const DCTYPE_TRANSLATION_MAP = {
  [Product.DC_IMPORT]: 'importDC',
  [Product.DC_EXPORT]: 'exportDC'
} as { [product: string]: string };
