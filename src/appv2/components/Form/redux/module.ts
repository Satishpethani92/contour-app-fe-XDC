/* eslint-disable import/prefer-default-export */
import { IModule } from 'redux-dynamic-modules';
import reducer, { FormSliceState, IDENTIFIER } from './slice';

const FormModule: IModule<FormSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default FormModule;
