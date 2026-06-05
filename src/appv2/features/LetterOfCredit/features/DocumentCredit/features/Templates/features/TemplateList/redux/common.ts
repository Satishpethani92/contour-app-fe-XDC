import { EntityState } from '@reduxjs/toolkit';
import { DocumentCreditTemplate } from '../../../../../redux';

export const IDENTIFIER = 'Template.List';

export type TemplateState = {
  templates: EntityState<DocumentCreditTemplate>;
};

export type TemplateSliceState = {
  [IDENTIFIER]: TemplateState;
};

export type TRemoveTemplate = {
  id: string;
  listTemplate: DocumentCreditTemplate[];
};
