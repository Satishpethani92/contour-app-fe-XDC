import { createSlice } from '@reduxjs/toolkit';
import { MAIN_MENU_IDENTIFIER } from './common';

const mainMenuSlice = createSlice({
  name: MAIN_MENU_IDENTIFIER,
  initialState: {
    currentTabIndex: 0,
    isCollapsed: false
  },
  reducers: {
    setCurrentTabIndex(state, { payload: currentTabIndex }) {
      state.currentTabIndex = currentTabIndex;
    },
    setIsCollapsed(state, { payload: isCollapsed }) {
      state.isCollapsed = isCollapsed;
    }
  }
});

export const { setCurrentTabIndex, setIsCollapsed } = mainMenuSlice.actions;

const mainMenuReducer = mainMenuSlice.reducer;
export default mainMenuReducer;
