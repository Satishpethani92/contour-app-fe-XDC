import { createEntityAdapter } from '@reduxjs/toolkit';
import { DocumentCreditTemplate } from '../../../../../redux';

export const templatesAdapter = createEntityAdapter<DocumentCreditTemplate>({
  selectId: template => template.id
});
