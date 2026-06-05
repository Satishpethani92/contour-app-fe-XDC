import { IModule } from 'redux-dynamic-modules';
import { IDENTIFIER, TemplateSliceState } from './common';
import reducer from './slice';

const TemplatesModules: IModule<TemplateSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default TemplatesModules;
