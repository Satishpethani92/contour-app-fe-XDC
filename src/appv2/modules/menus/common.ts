export const MAIN_MENU_IDENTIFIER = 'mainMenu' as const;

export type MenuState = {
  currentTabIndex: number;
  isCollapsed: boolean;
  currentTab?: string;
};

export type MenuSliceState = {
  [MAIN_MENU_IDENTIFIER]: MenuState;
};
