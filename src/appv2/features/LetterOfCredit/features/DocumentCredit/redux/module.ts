import { IModule } from 'redux-dynamic-modules';
import FormModule, { fieldsReceived } from 'src/appv2/components/Form/redux';
import { getAllStaticFieldMetaData } from '../form';
import { DocumentCreditSliceState, IDENTIFIER } from './common';
import reducer from './slice';

const DocumentCreditModule: IModule<DocumentCreditSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  },
  initialActions: [fieldsReceived(getAllStaticFieldMetaData())]
};

export default [FormModule, DocumentCreditModule];
