import React from 'react';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { connect } from 'react-redux';
import { RouteComponentProps, withRouter } from 'react-router-dom';
import { userService } from 'Services';
import { PRODUCT } from 'src/appv2/constant/Product';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import {
  IdentitySliceState,
  isDCEnabledSelector
} from 'src/appv2/modules/identity';
import {
  canCurrentUserAccessDC,
  canCurrentUserAccessExportDC,
  canCurrentUserAccessImportDC
} from 'src/appv2/modules/user';
import Styled, { css } from 'styled-components';

import { colors } from '../../../app/ui/components/Variables';

import { GetProducts, GetProductsProps } from './GetProducts';
import { Tab } from './Tab';
import { UserSliceState } from 'src/appv2/modules/user/common';
import { AppSliceState } from 'src/appv2/modules/app';

const setSession = (tab: Tab) => {
  if (!!tab && !!tab.roles) {
    sessionStorage.setItem('userRole', tab.roles.join(','));
    sessionStorage.setItem('currentRole', tab.roles[tab.roles.length - 1]); // DEVNOTE: set assumption role.
    sessionStorage.setItem('userType', tab.userType);
  }
};

export interface HomeMenuProps {
  onChangeTab?: (tabs: { currentTab: string; nextTab: string }) => void;
}

const StyledMenuList = Styled.div`
  color: ${colors.white};
  font-weight: 600;
  font-size: 16px;
  line-height: 24px;
`;

const StyledMenuItem = Styled.div`
  cursor: pointer;
  padding: 16px;
  text-align: center;
  ${(props: { isActive: boolean }) =>
    props.isActive &&
    css`
      border-left: 4px solid ${colors.functionalBlue};
    `}  
`;

const HomeMenu: React.FC<
  HomeMenuProps & GetProductsProps & RouteComponentProps
> = props => {
  const { onChangeTab } = props;
  const { t } = useTranslation();
  const userType = userService.userType;
  const type = useDcListType();
  const [currentTab, setCurrentTab] = useState<string>(PRODUCT.DC_IMPORT);
  const initTabs = GetProducts(props);

  useEffect(() => {
    const { pathname } = props.location;

    switch (pathname) {
      case '/ui/request/lclist': {
        const tab = !type
          ? initTabs()[0]
          : (initTabs().find(tabElement => tabElement.id === type) as Tab);
        setSession(tab);
        if (tab) {
          setCurrentTab(tab.id);
        }
        break;
      }
      case '/ui/bolero': {
        setCurrentTab(PRODUCT.BOLERO);
        break;
      }
      default: {
        if (/\/ui\/bolero/.test(pathname)) {
          setCurrentTab(PRODUCT.BOLERO);
        } else if (/\/ui\/account/.test(pathname)) {
          setCurrentTab('account');
        }
        break;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeTab = (nextTab: Tab) => {
    if (nextTab.id) {
      onChangeTab && onChangeTab({ currentTab, nextTab: nextTab.id });
      setCurrentTab(nextTab.id);
    }
    setSession(nextTab);
    props.history.push(nextTab.path);
  };

  return (
    <StyledMenuList>
      {initTabs().map((tab: Tab, index: number) => {
        const icon = tab.icon;
        const isActive =
          (tab.userType === userType || tab.userType === null) &&
          currentTab === tab.id;
        return (
          <StyledMenuItem
            isActive={isActive}
            key={index}
            onClick={() => changeTab(tab)}
            data-testid={t(tab.label).replace(/\s/g, '')}
          >
            <SVG src={icon} className="item-icon"></SVG>
            <div className="item-text">{t(tab.label)}</div>
          </StyledMenuItem>
        );
      })}
    </StyledMenuList>
  );
};

const mapStateToProps = (
  state: IdentitySliceState & UserSliceState & AppSliceState
) => ({
  isReduxInitialized: state.app.initialized,
  isDCEnabled: isDCEnabledSelector(state),
  canAccessDC: canCurrentUserAccessDC(state),
  canAccessImportDC: canCurrentUserAccessImportDC(state),
  canAccessExportDC: canCurrentUserAccessExportDC(state)
});

export default connect(mapStateToProps)(withRouter(HomeMenu) as any);
