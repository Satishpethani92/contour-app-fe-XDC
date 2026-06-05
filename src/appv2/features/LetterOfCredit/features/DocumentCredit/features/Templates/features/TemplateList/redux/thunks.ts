import { createAsyncThunk } from '@reduxjs/toolkit';
import { deleteTemplate, getTemplates } from 'src/appv2/services';
import { DocumentCreditTemplate } from '../../../../../redux';
import { IDENTIFIER, TemplateSliceState } from './common';

export const fetchTemplates = createAsyncThunk<
  DocumentCreditTemplate[],
  void,
  { state: TemplateSliceState }
>(`${IDENTIFIER}/fetchTemplates`, getTemplates);

export const removeTemplate = createAsyncThunk<
  string,
  string,
  { state: TemplateSliceState }
>(`${IDENTIFIER}/removeTemplate`, id => {
  return deleteTemplate(id)
    .then(() => id)
    .catch(error => error);
});
