import { IModule } from 'redux-dynamic-modules';
import { MAIN_MENU_IDENTIFIER, MenuSliceState } from './common';
import mainMenuReducer from './mainMenuSlice';

const menuModule: IModule<MenuSliceState> = {
  id: MAIN_MENU_IDENTIFIER,
  reducerMap: {
    [MAIN_MENU_IDENTIFIER]: mainMenuReducer
  },
  retained: true
};

export { menuModule };
