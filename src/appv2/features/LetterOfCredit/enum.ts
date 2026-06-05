import { Values } from 'src/types';

export const FormTags = {
  ACCEPTED: 'ACCEPTED',
  PREVIEW: 'PREVIEW',
  DRAFT: 'DRAFT',
  RETURNED: 'RETURNED',
  BANK_REVIEW: 'BANK_REVIEW',
  TERMINATED: 'TERMINATED'
} as const;

export const BnoProducts = {
  DC: 'DC'
};

export type FormTagsType = Values<typeof FormTags>;
