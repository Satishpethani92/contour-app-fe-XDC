import { compose } from '@reduxjs/toolkit';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { WithTranslation, withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { connect } from 'react-redux';
import { RouteComponentProps, withRouter } from 'react-router-dom';
import { classNames, userService } from 'Services';
import { PRODUCT } from 'src/appv2/constant/Product';
import { withDcListType } from 'src/appv2/features/DcList/hooks';
import { $expose } from 'Tools';
import {
  IdentitySliceState,
  isDCEnabledSelector
} from 'src/appv2/modules/identity';
import {
  canCurrentUserAccessDC,
  canCurrentUserAccessExportDC,
  canCurrentUserAccessImportDC
} from 'src/appv2/modules/user';
import { GetProducts, GetProductsProps } from './GetProducts';
import { MenuState } from 'src/appv2/modules/menus';
import { Tab } from './Tab';
import { AppSliceState } from 'src/appv2/modules/app';
import { UserSliceState } from 'src/appv2/modules/user/common';
import { ProductType } from 'src/types';

interface SidemenuProps
  extends GetProductsProps,
    RouteComponentProps,
    WithTranslation {
  isReduxInitialized: boolean;
  productType: ProductType;
}

const mapStateToProps = (
  state: AppSliceState & IdentitySliceState & UserSliceState
) => ({
  isReduxInitialized: state.app.initialized,
  isDCEnabled: isDCEnabledSelector(state),
  canAccessDC: canCurrentUserAccessDC(state),
  canAccessImportDC: canCurrentUserAccessImportDC(state),
  canAccessExportDC: canCurrentUserAccessExportDC(state)
});

const Sidemenu: React.FC<SidemenuProps> = props => {
  const {
    location,
    history,
    t,
    productType,
    isReduxInitialized,
    isDCEnabled,
    canAccessDC,
    canAccessImportDC,
    canAccessExportDC
  } = props;

  const [state, setState] = useState<MenuState>({
    isCollapsed: false,
    currentTab: PRODUCT.DC_IMPORT,
    currentTabIndex: 0
  });

  // Memoize tabs generator to avoid recreating on every render
  const getInitTabs = useMemo(
    () =>
      GetProducts({
        isDCEnabled,
        canAccessDC,
        canAccessImportDC,
        canAccessExportDC
      }),
    [isDCEnabled, canAccessDC, canAccessImportDC, canAccessExportDC]
  );

  const initTabs = useMemo(() => getInitTabs(), [getInitTabs]);

  // Expose to global scope for debugging (only in development)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      $expose('sidemenu', { state, initTabs });
    }
  }, [state, initTabs]);

  const setSession = useCallback((tab: Tab) => {
    if (tab && tab.roles) {
      sessionStorage.setItem('userRole', tab.roles.join(','));
      sessionStorage.setItem('currentRole', tab.roles[tab.roles.length - 1]);
      sessionStorage.setItem('userType', tab.userType);
    }
  }, []);

  const updateAppearance = useCallback(() => {
    const { pathname } = location;
    const loadingTab: Tab = !productType
      ? initTabs[0]
      : (initTabs.find(tab => tab.id === productType) as Tab);

    switch (pathname) {
      case '/ui/requests/templates':
      case '/ui/requests/template/create':
      case '/ui/requests/template/edit':
      case '/ui/requests/create':
        setState({
          isCollapsed: false,
          currentTab: PRODUCT.DC_IMPORT,
          currentTabIndex: 0
        });
        break;
      case '/ui/request/lclist': {
        setSession(loadingTab);
        setState({
          isCollapsed: false,
          currentTab: loadingTab.id,
          currentTabIndex: 0
        });
        break;
      }
      case '/ui/bolero': {
        setState({
          isCollapsed: false,
          currentTab: PRODUCT.BOLERO,
          currentTabIndex: 0
        });
        break;
      }
      default: {
        if (/\/ui\/bolero/.test(pathname)) {
          setState({
            currentTab: PRODUCT.BOLERO,
            isCollapsed: false,
            currentTabIndex: 0
          });
        } else if (/\/ui\/account/.test(pathname)) {
          setState({
            currentTab: 'account',
            isCollapsed: false,
            currentTabIndex: 0
          });
        } else {
          setState({
            currentTab: loadingTab?.id ?? PRODUCT.DC_IMPORT,
            isCollapsed: true,
            currentTabIndex: 0
          });
        }
        break;
      }
    }
  }, [location, productType, initTabs, setSession]);

  // Update appearance on mount and when dependencies change
  useEffect(() => {
    updateAppearance();
  }, [updateAppearance]);

  // Update appearance when Redux initializes
  useEffect(() => {
    if (isReduxInitialized) {
      updateAppearance();
    }
  }, [isReduxInitialized, updateAppearance]);

  const changeTab = useCallback(
    (tab: Tab) => {
      if (tab.id) {
        setState(prevState => ({
          ...prevState,
          currentTab: tab.id
        }));
      }

      setSession(tab);
      history.push(tab.path);
    },
    [setSession, history]
  );

  const userType = userService.userType;

  return (
    <div
      className={classNames({
        'contour-sidemenu': true,
        'is-primary': true,
        'is-collapsed': state.isCollapsed
      })}
    >
      <div className="contour-sidemenu-start">
        {initTabs.map((tab, index) => {
          const icon = tab.icon;
          const isActive =
            (tab.userType === userType || tab.userType === null) &&
            state.currentTab === tab.id;

          return (
            <div
              key={index}
              onClick={() => changeTab(tab)}
              data-testid={t(tab.label).replace(/\s/g, '')}
              className={classNames({
                'contour-sidemenu-item': true,
                'is-active': isActive
              })}
            >
              <SVG src={icon} className="item-icon"></SVG>
              <span className="item-text">{t(tab.label)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default compose<React.ComponentClass>(
  withDcListType,
  withRouter,
  withTranslation(),
  connect(mapStateToProps)
)(Sidemenu);
