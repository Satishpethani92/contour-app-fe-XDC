import { IModule } from 'redux-dynamic-modules';
import { FormFieldMetadata } from 'src/appv2/components/Form';
import FormModule, { fieldsReceived } from 'src/appv2/components/Form/redux';
import reducer from './slice';
import { DPFormSliceState, IDENTIFIER } from './common';
import { Meta } from '../core';

const getAllFieldMetaData = () =>
  Object.values(Meta).reduce((seed: FormFieldMetadata[], current) => {
    return [...seed, ...Object.values(current)];
  }, []);

const DPFormModule: IModule<DPFormSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  },
  initialActions: [fieldsReceived(getAllFieldMetaData())]
};

export default [FormModule, DPFormModule];
