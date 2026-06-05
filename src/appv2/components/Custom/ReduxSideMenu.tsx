/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { MAIN_MENU_IDENTIFIER, MenuSliceState } from 'src/appv2/modules/menus';
import {
  setCurrentTabIndex,
  setIsCollapsed
} from 'src/appv2/modules/menus/mainMenuSlice';
import { mainTabsSelector } from 'src/appv2/modules/menus/selectors';

import { classNames } from '../../../app/services';

const ReduxSideMenu = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentTabIndex: currentMenu, isCollapsed } =
    useSelector((state: MenuSliceState) => state[MAIN_MENU_IDENTIFIER]) || {};
  const tabs = useSelector(mainTabsSelector);

  useEffect(() => {
    const currentTabIndex = tabs.findIndex(
      tab => location.pathname.indexOf(tab.path) > -1
    );
    const currentTab = tabs[currentTabIndex];

    if (!currentTab) {
      return;
    }

    dispatch(setCurrentTabIndex(currentTabIndex));
    dispatch(setIsCollapsed(location.pathname !== currentTab.path));
  }, [location, tabs]);

  return (
    <div
      className={classNames({
        'contour-sidemenu': true,
        'is-primary': true,
        'is-collapsed': isCollapsed
      })}
    >
      <div className="contour-sidemenu-start">
        {tabs.map((tab, index) => {
          const isActive = currentMenu === index;
          return (
            <Link
              key={index}
              data-testid={`side-menu_${tab.name}`}
              to={tab.path}
              className={classNames({
                'contour-sidemenu-item': true,
                'is-active': isActive
              })}
            >
              <SVG src={tab.icon} className="item-icon" />
              <span className="item-text">{t(tab.label)}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default ReduxSideMenu;
