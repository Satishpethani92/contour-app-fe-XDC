import { Document as DocType, Values } from 'src/types';
import { BankCoverLetter, Document } from './fields';

export const replaceBank = (text: string, bank: string) =>
  text.replace('{{bank}}', bank);

export const getBankField = (
  bank: string,
  field: Values<typeof BankCoverLetter> | string
) => replaceBank(field, bank);

export const getBankI18N = (field: Values<typeof BankCoverLetter> | string) => [
  replaceBank(field, 'field_bank'),
  replaceBank(field, 'placeholder_bank')
];

export const replaceDocument = (text: string, document: string) =>
  text.replace('{{document}}', document);

export const reduceDocumentName = (document: DocType) =>
  `${document.documentType}:${document.subtype ?? '0'}`;

export const getDocumentField = (
  document: string,
  field: Values<typeof Document> | string
) => replaceDocument(field, document);

export const getDocumentI18N = (field: Values<typeof Document> | string) => [
  replaceDocument(field, 'field_document'),
  replaceDocument(field, 'placeholder_document')
];
