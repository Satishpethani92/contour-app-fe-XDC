import {
  createEntityAdapter,
  createSlice,
  EntityId,
  EntityState,
  PayloadAction,
  Update
} from '@reduxjs/toolkit';
import { FormFieldMetadata } from 'src/appv2/components/Form';

export const IDENTIFIER = 'Form';

/** @todo since module is optionally loaded the type should be optional, will need to properly address this when available */
export interface FormSliceState {
  [IDENTIFIER]: FormState;
}

export type FormPanelMetadata = {
  id: string;
  order: number;
  title: string;
  errorFields: string[];
};

export type FormState = {
  fields: EntityState<FormFieldMetadata>;
  panels: EntityState<FormPanelMetadata>;
  fieldPanelMapping: {
    [field: string]: string;
  };
};

export const fieldsAdapter = createEntityAdapter<FormFieldMetadata>({
  selectId: field => field.name
});

export const panelsAdapter = createEntityAdapter<FormPanelMetadata>({
  selectId: panel => panel.id,
  sortComparer: (panel1, panel2) => panel1.order - panel2.order
});

const panelFieldsMap = (
  fields: { [field: string]: any },
  fieldPanelMapping: FormState['fieldPanelMapping']
) =>
  Object.keys(fields).reduce((seed: { [panelId: string]: string[] }, field) => {
    const panel = fieldPanelMapping[field];
    if (panel) {
      seed[panel] = [...(seed[panel] ?? []), field];
    }
    return seed;
  }, {});

const initialState: FormState = {
  panels: panelsAdapter.getInitialState(),
  fields: fieldsAdapter.getInitialState(),
  fieldPanelMapping: {}
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    setPanelOrder(state, { payload }: PayloadAction<string[]>) {
      payload.length &&
        panelsAdapter.updateMany(
          state.panels,
          payload.map((id, i) => ({
            id,
            changes: {
              order: i
            }
          }))
        );
    },
    notifyValidationError(
      state,
      { payload }: PayloadAction<{ [field: string]: string }>
    ) {
      const payloadPanelFields = panelFieldsMap(
        payload,
        state.fieldPanelMapping
      );
      panelsAdapter.updateMany(
        state.panels,
        state.panels.ids.map(id => ({
          id,
          changes: {
            errorFields: payloadPanelFields[id] ?? []
          }
        }))
      );
    },
    removeValidationError(
      state,
      { payload }: PayloadAction<{ [field: string]: boolean }>
    ) {
      const payloadPanelFields = panelFieldsMap(
        payload,
        state.fieldPanelMapping
      );
      panelsAdapter.updateMany(
        state.panels,
        Object.keys(payloadPanelFields).map(id => ({
          id,
          changes: {
            errorFields: state.panels.entities[id]?.errorFields.filter(
              field => !payloadPanelFields[id].includes(field)
            )
          }
        }))
      );
    },
    removeAllValidationError(state) {
      panelsAdapter.updateMany(
        state.panels,
        state.panels.ids.map(id => ({
          id,
          changes: {
            errorFields: []
          }
        }))
      );
    },
    panelReceived(state, action: PayloadAction<FormPanelMetadata>) {
      panelsAdapter.upsertOne(state.panels, action.payload);
    },
    panelRemoved(state, action: PayloadAction<EntityId>) {
      panelsAdapter.removeOne(state.panels, action.payload);
    },
    mapFieldToPanel(
      state,
      {
        payload: { fieldName, panelId }
      }: PayloadAction<{ fieldName: string; panelId: string }>
    ) {
      state.fieldPanelMapping[fieldName] = panelId;
    },
    fieldsAdded(state, action: PayloadAction<FormFieldMetadata[]>) {
      fieldsAdapter.upsertMany(state.fields, action.payload);
    },
    fieldsReceived(state, action: PayloadAction<FormFieldMetadata[]>) {
      fieldsAdapter.setAll(state.fields, action.payload);
    },
    fieldsUpdated(state, action: PayloadAction<Update<FormFieldMetadata>[]>) {
      fieldsAdapter.updateMany(state.fields, action.payload);
    },
    fieldUpdated(state, action: PayloadAction<Update<FormFieldMetadata>>) {
      fieldsAdapter.updateOne(state.fields, action.payload);
    },
    fieldsRemoved(state, action: PayloadAction<EntityId[]>) {
      fieldsAdapter.removeMany(state.fields, action.payload);
    }
  }
});

const { actions, reducer } = slice;

export const {
  notifyValidationError,
  removeValidationError,
  removeAllValidationError,
  setPanelOrder,
  mapFieldToPanel,
  panelReceived,
  panelRemoved,
  fieldsAdded,
  fieldsReceived,
  fieldsUpdated,
  fieldUpdated,
  fieldsRemoved
} = actions;

export default reducer;
