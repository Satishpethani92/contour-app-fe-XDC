import { createSlice } from '@reduxjs/toolkit';
import { templatesAdapter } from './adapters';
import { IDENTIFIER } from './common';
import { fetchTemplates, removeTemplate } from './thunks';

const slice = createSlice({
  name: IDENTIFIER,
  initialState: {
    templates: templatesAdapter.getInitialState()
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchTemplates.fulfilled, (state, { payload }) => {
        templatesAdapter.setAll(state.templates, payload);
      })
      .addCase(removeTemplate.fulfilled, (state, { payload }) => {
        templatesAdapter.removeOne(state.templates, payload);
      });
  }
});

const { reducer } = slice;

export default reducer;
