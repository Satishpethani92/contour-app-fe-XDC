import { IModule } from 'redux-dynamic-modules';
import { IDENTIFIER, LetterOfCreditSliceState } from './common';
import reducer from './slice';

const LetterOfCreditodule: IModule<LetterOfCreditSliceState> = {
  id: IDENTIFIER,
  reducerMap: {
    [IDENTIFIER]: reducer
  }
};

export default LetterOfCreditodule;
