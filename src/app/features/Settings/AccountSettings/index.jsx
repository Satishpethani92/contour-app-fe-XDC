import Header from 'src/appv2/components/Custom/Header';
import { Col } from 'Layouts';
import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { useSelector } from 'react-redux';
import { Redirect, Switch } from 'react-router-dom';
import { useAppSettings } from 'src/appv2/modules/app';
import { userCurrentSelector } from 'src/appv2/modules/user';
import styled from 'styled-components';

import NavLink from '../../../components/Common/NavLink';
import Sidemenu from '../../../../appv2/components/Custom/ReduxSideMenu';
import BASE_PATH from '../../../../appv2/constant/BasePath';
import { USER_SCOPE } from '../../../../appv2/constant/User';
import AuthRoute from '../../../containers/Routes/AuthRoute';
import UserUtils from '../../../utils/UserUtils';

import AccountNetwork from './AccountNetwork';
import MyAccount from './MyAccount';
import MyCompanyProfile from './MyCompanyProfile';
import AccountSecurity from './Security';

const Container = styled.div`
  margin: 0 40px 24px;
  border-radius: 9px;
  display: flex;
  height: 90vh;
  min-height: 600px;
`;

const Tabs = styled.div`
  width: 270px;
  background-color: #f5f5f5;
`;

const StyledNavLink = styled(NavLink)`
  display: block;
  padding: 16px 32px;
  color: #858585;
  font-size: 15px;

  &.selected {
    background-color: white;
    color: #4a4a4a;
    font-weight: 500;
    border-right: solid 5px ${props => props.theme.primary_color};
  }

  svg,
  span {
    vertical-align: middle;
    margin-right: 8px;
  }
`;

const AccountIdentityBubble = styled.div`
  width: 156px;
  height: 156px;
  font-size: 70px;
  line-height: 150px;
  font-weight: bold;
  color: ${props => props.theme.secondary_color};
  background-color: ${props => props.theme.primary_color};
  border-radius: 50%;
  text-align: center;
  margin: 48px auto 0;
`;

const AccountAppVersion = styled.p`
  text-align: center;
  font-weight: 500;
  margin: 12px 0;
`;

const Tab = ({ children, ...restProps }) => {
  return (
    <StyledNavLink {...restProps} activeClassName="selected">
      {children}
    </StyledNavLink>
  );
};

const TabDetail = styled(Col)`
  background-color: white;
  overflow-y: scroll;
  overflow-x: hidden;
`;

const AccountSettings = ({ location }) => {
  const { t } = useTranslation();
  const { version } = useAppSettings();
  const currentUser = useSelector(userCurrentSelector);
  const isSAMLUser = UserUtils.getUserScope(currentUser) === USER_SCOPE.SAML;
  const name = currentUser?.displayName || '';
  const firstLetter =
    typeof name === 'string' && name.length && name.charAt(0).toUpperCase();

  return (
    <>
      <Sidemenu />
      <Col className="contour-main">
        <Header />
        <Container>
          <Tabs>
            <AccountIdentityBubble>{firstLetter}</AccountIdentityBubble>
            <AccountAppVersion>
              {t('features.Settings.AccountSettings.appVersion', { version })}
            </AccountAppVersion>
            <Tab to={BASE_PATH.myAccount}>
              <SVG src="/assets/svgs/person.svg" />
              <span>
                {t('features.Settings.AccountSettings.button.myAccount')}
              </span>
            </Tab>
            <Tab to={BASE_PATH.myCompanyProfile}>
              <SVG src="/assets/svgs/business-24-px.svg" />
              <span>
                {t('features.Settings.AccountSettings.label.companyProfile')}
              </span>
            </Tab>
            {
              <Tab to={BASE_PATH.accountNetwork}>
                <SVG src="/assets/svgs/public-24-px.svg" />
                <span>
                  {t('features.Settings.AccountSettings.button.network')}
                </span>
              </Tab>
            }
            {!isSAMLUser && (
              <Tab to={BASE_PATH.accountSecurity}>
                <SVG src="/assets/svgs/lock-24-px.svg" />
                <span>
                  {t(
                    'features.Settings.AccountSettings.button.securitySettings'
                  )}
                </span>
              </Tab>
            )}
          </Tabs>
          <TabDetail>
            <Switch>
              <AuthRoute
                exact
                path={BASE_PATH.myAccount}
                permission="all"
                component={MyAccount}
              />
              <AuthRoute
                exact
                path={BASE_PATH.myCompanyProfile}
                permission="all"
                component={MyCompanyProfile}
              />
              <AuthRoute
                path={BASE_PATH.accountNetwork}
                permission="all"
                component={AccountNetwork}
              />
              <AuthRoute
                path={BASE_PATH.accountSecurity}
                permission="all"
                component={AccountSecurity}
              />
              <Redirect to={BASE_PATH.myAccount} />
            </Switch>
          </TabDetail>
        </Container>
      </Col>
    </>
  );
};

export default AccountSettings;
