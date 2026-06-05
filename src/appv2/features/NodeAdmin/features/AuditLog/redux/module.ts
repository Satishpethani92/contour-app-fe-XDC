import { IModule } from 'redux-dynamic-modules';
import reducer from './slice';
import { AuditLogSliceState, IDENTIFIER } from './common';

const AuditLogModule: IModule<AuditLogSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default AuditLogModule;
