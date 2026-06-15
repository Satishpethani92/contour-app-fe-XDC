import { compose } from '@reduxjs/toolkit';
import React from 'react';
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
import { KeyOf, ProductType } from 'src/types';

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

class Sidemenu extends React.Component<SidemenuProps, MenuState> {
  initTabs: () => Tab[];

  constructor(props: SidemenuProps) {
    super(props);
    this.state = {
      isCollapsed: false,
      currentTab: PRODUCT.DC_IMPORT,
      currentTabIndex: 0
    };
    this.initTabs = GetProducts(this.props);

    $expose('sidemenu', this);
  }

  componentDidMount() {
    this.updateAppearance();
  }

  componentDidUpdate(prevProps: SidemenuProps) {
    if (prevProps.location !== this.props.location) {
      this.updateAppearance();
    }
    if (!prevProps.isReduxInitialized && this.props.isReduxInitialized) {
      this.updateAppearance();
    }
    if (
      [
        'isReduxInitialized',
        'isDCEnabled',
        'canAccessDC',
        'canAccessImportDC',
        'canAccessExportDC'
      ].some(
        propKey =>
          prevProps[propKey as KeyOf<SidemenuProps>] !==
          this.props[propKey as KeyOf<SidemenuProps>]
      )
    ) {
      this.initTabs = GetProducts(this.props);
    }
  }

  updateAppearance = () => {
    const { pathname } = this.props.location;
    const loadingTab: Tab = !this.props.productType
      ? this.initTabs()[0]
      : (this.initTabs().find(tab => tab.id === this.props.productType) as Tab);

    switch (pathname) {
      case '/ui/requests/templates':
      case '/ui/requests/template/create':
      case '/ui/requests/template/edit':
      case '/ui/requests/create':
        this.setState({
          isCollapsed: false,
          currentTab: PRODUCT.DC_IMPORT
        });
        break;
      case '/ui/request/lclist': {
        this.setSession(loadingTab);

        this.setState({
          isCollapsed: false,
          currentTab: loadingTab.id
        });
        break;
      }
      case '/ui/bolero': {
        this.setState({
          isCollapsed: false,
          currentTab: PRODUCT.BOLERO
        });
        break;
      }
      default: {
        if (/\/ui\/bolero/.test(pathname)) {
          this.setState({
            currentTab: PRODUCT.BOLERO,
            isCollapsed: false
          });
        } else if (/\/ui\/account/.test(pathname)) {
          this.setState({
            currentTab: 'account',
            isCollapsed: false
          });
        } else {
          this.setState({
            currentTab: loadingTab?.id ?? PRODUCT.DC_IMPORT,
            isCollapsed: true
          });
        }
        break;
      }
    }
  };

  changeTab = (tab: Tab) => {
    if (tab.id) {
      this.setState({
        currentTab: tab.id
      });
    }

    this.setSession(tab);

    this.props.history.push(tab.path);
  };

  setSession(tab: Tab) {
    if (!!tab && !!tab.roles) {
      sessionStorage.setItem('userRole', tab.roles.join(','));
      sessionStorage.setItem('currentRole', tab.roles[tab.roles.length - 1]); // DEVNOTE: set assumption role.
      sessionStorage.setItem('userType', tab.userType);
    }
  }

  render() {
    const { t } = this.props;
    const userType = userService.userType;

    return (
      <div
        className={classNames({
          'contour-sidemenu': true,
          'is-primary': true,
          'is-collapsed': this.state.isCollapsed
        })}
      >
        <div className="contour-sidemenu-start">
          {this.initTabs().map((tab, index) => {
            const icon = tab.icon;
            const isActive =
              (tab.userType === userType || tab.userType === null) &&
              this.state.currentTab === tab.id;

            return (
              <div
                key={index}
                onClick={this.changeTab.bind(this, tab)}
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
  }
}

export default compose<React.ComponentClass>(
  withDcListType,
  withRouter,
  withTranslation(),
  connect(mapStateToProps)
)(Sidemenu);
