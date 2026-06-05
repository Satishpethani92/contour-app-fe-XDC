import Header from 'src/appv2/components/Custom/Header';
import { Col } from 'Layouts';
import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { Switch, useLocation, Redirect } from 'react-router-dom';
import styled from 'styled-components';
import { MainRoutes } from 'src/appv2/routes';

import NavLink from '../../../components/Common/NavLink';
import BASE_PATH from '../../../../appv2/constant/BasePath';
import AuthRoute from '../../../containers/Routes/AuthRoute';
import withAdminPrivilege from '../../../hocs/withAdminPrivilege';
import SharedMailbox from '../Shared/SharedMailbox';
import CompanyNetwork from './CompanyNetwork';
import Customisation from './Customisation';
import UserRolesRoutes from './UserRoles/Routes';
import UsersRoutes from './Users/Routes';
import SecurityRoutes from './Security/Routes';
import AuditTrail from './AuditTrail';
import { useState } from 'react';
import ApprovalProcessRoutes from './ApprovalProcess/Routes';
const CompanySettings = () => {
  const { t } = useTranslation();
  const [isAPAccordianClicked, setAPAccordianClicked] = useState(false);
  return (
    <>
      <Body>
        <SideMenu>
          <BackNavigator
            className="page-option has-gap "
            to="/ui/request/lclist"
            data-testid="back-to-home-navigator"
          >
            <SVG
              src="/assets/svgs/arrow-left-c.svg"
              className="icon ion-arrow-left-c"
            />
            <span>
              {t('features.Settings.CompanySettings.header.backToContour')}
            </span>
          </BackNavigator>
          <Title>
            <GearIcon src="/assets/svgs/gear-a.svg" />
            <div>
              {t('features.Settings.CompanySettings.title.companySettings')}
            </div>
          </Title>
          <Tab to={BASE_PATH.userRoles}>
            <SVG src="/assets/svgs/person-with-gear-24-px.svg" />
            <span>
              {t('features.Settings.CompanySettings.button.userRoles')}
            </span>
          </Tab>
          <Tab to={BASE_PATH.users}>
            <SVG src="/assets/svgs/overlapped-people-on-solid-circle.svg" />
            <span>{t('features.Settings.CompanySettings.button.users')}</span>
          </Tab>
          <Tab to={BASE_PATH.companyNetwork}>
            <SVG src="/assets/svgs/public-24-px.svg" />
            <span>{t('features.Settings.CompanySettings.button.network')}</span>
          </Tab>
          <Tab to={BASE_PATH.customisation}>
            <SVG src="/assets/svgs/hammer-24-px.svg" />
            <span>
              {t('features.Settings.CompanySettings.button.customisation')}
            </span>
          </Tab>
          <Tab to={BASE_PATH.sharedMailbox}>
            <SVG src="/assets/svgs/inbox.svg" />
            <span>{t('common.text.sharedMailbox')}</span>
          </Tab>
          <Tab to={BASE_PATH.companySecurity}>
            <SVG src="/assets/svgs/lock-24-px.svg" />
            <span>
              {t('features.Settings.CompanySettings.button.securitySettings')}
            </span>
          </Tab>
          <Tab to={BASE_PATH.auditTrail}>
            <SVG src="/assets/svgs/dns-24-px.svg" />
            <span>
              {t('features.Settings.CompanySettings.button.auditTrail')}
            </span>
          </Tab>
          <Accordian>
            <AccordianChevronClick
              setAPAccordianClicked={setAPAccordianClicked}
              isAPAccordianClicked={isAPAccordianClicked}
            >
              <SVG src="/assets/svgs/user-approval-filled.svg" />
              <span>
                {t('features.Settings.CompanySettings.button.ApprovalProcess')}
              </span>
              <span style={{ height: '100%' }}>
                {!isAPAccordianClicked && (
                  <SVG
                    src="/assets/svgs/chevron-right.svg"
                    style={{
                      width: '16px',
                      height: '12px',
                      visibility: isAPAccordianClicked ? 'hidden' : 'visible'
                    }}
                  />
                )}
                {isAPAccordianClicked && (
                  <SVG
                    src="/assets/svgs/chevron-up.svg"
                    style={{
                      width: '16px',
                      height: '12px',
                      visibility: !isAPAccordianClicked ? 'hidden' : 'visible'
                    }}
                  />
                )}
              </span>
            </AccordianChevronClick>
            {isAPAccordianClicked && (
              <ImportExportComponent>
                {
                  <Tab to={BASE_PATH.approvalProcessImportDC}>
                    <span>
                      {t('features.Settings.CompanySettings.button.ImportDC')}
                    </span>
                  </Tab>
                }
                {
                  <Tab to={BASE_PATH.approvalProcessExportDC}>
                    <span>
                      {t('features.Settings.CompanySettings.button.ExportDC')}
                    </span>
                  </Tab>
                }
              </ImportExportComponent>
            )}
          </Accordian>
        </SideMenu>
        <Col>
          <Header />
          <TabContainer>
            <Switch>
              <AuthRoute
                path={BASE_PATH.userRoles}
                permission="all"
                component={UserRolesRoutes}
              />
              <AuthRoute
                path={BASE_PATH.users}
                permission="all"
                component={UsersRoutes}
              />
              <AuthRoute
                path={BASE_PATH.companyNetwork}
                permission="all"
                component={CompanyNetwork}
              />
              <AuthRoute
                exact
                path={BASE_PATH.customisation}
                permission="all"
                component={Customisation}
              />
              <AuthRoute
                path={BASE_PATH.sharedMailbox}
                permission="all"
                component={SharedMailbox}
              />
              <AuthRoute
                path={BASE_PATH.companySecurity}
                permission="all"
                component={SecurityRoutes}
              />
              <AuthRoute
                path={BASE_PATH.auditTrail}
                permission="all"
                component={AuditTrail}
              />
              <AuthRoute
                path={BASE_PATH.approvalProcess}
                permission="all"
                component={ApprovalProcessRoutes}
              />
              <Redirect to={MainRoutes.ERROR} />
            </Switch>
          </TabContainer>
        </Col>
      </Body>
    </>
  );
};

const SideMenu = styled.div`
  font-size: 15px;
  min-width: 160px;
  margin-left: 98px;
`;

const TabContainer = styled.div`
  margin: 0 40px 32px 98px;
`;
const ImportExportComponent = styled.div`
  display: block;
  margin: 16px 0;
  font-size: 15px;

  svg,
  span {
    vertical-align: middle;
    margin-right: 1px;
    margin-left: 45px;
  }

  &.selected {
    opacity: 1;
    font-weight: 500;
  }
`;

const StyledNavLink = styled(NavLink)`
  display: block;
  margin: 16px 0;
  color: #002355;
  opacity: 0.25;
  font-size: 15px;

  &.selected {
    opacity: 1;
    font-weight: 500;
  }

  svg,
  span {
    vertical-align: middle;
    margin-right: 8px;
  }

  svg {
    width: 24px;
    height: 24px;
  }
`;
const StyledNavWithoutLink = styled.div`
  display: block;
  margin: 16px 0;
  color: #002355;
  opacity: 0.25;
  font-size: 15px;

  &.selected {
    opacity: 1;
    font-weight: 500;
  }

  svg,
  span {
    vertical-align: middle;
    margin-right: 8px;
  }

  svg {
    width: 24px;
    height: 24px;
  }
`;

const GearIcon = styled(SVG)`
  width: 32px;
  height: 32px;
`;

const Tab = ({ children, ...restProps }) => {
  const location = useLocation();
  const onTabClick = event => {
    if (location.pathname.includes(restProps.to)) {
      event.preventDefault();
    }
  };

  return (
    <StyledNavLink
      {...restProps}
      onClick={onTabClick}
      activeClassName="selected"
    >
      {children}
    </StyledNavLink>
  );
};

const Accordian = ({ children }) => {
  return <div style={{ cursor: 'pointer' }}>{children}</div>;
};

const AccordianChevronClick = ({ children, ...restProps }) => {
  const onTabClick = event => {
    restProps.setAPAccordianClicked(!restProps.isAPAccordianClicked);
  };

  return (
    <StyledNavWithoutLink onClick={onTabClick} activeClassName="selected">
      {children}
    </StyledNavWithoutLink>
  );
};
const Title = styled.div`
  color: #002355;
  font-size: 24px;
  font-weight: bold;
  margin-top: 24px;
  margin-bottom: 60px;

  svg {
    margin-right: 8px;
  }

  div {
    max-width: 120px;
    display: inline-block;
  }
`;

const Body = styled.div`
  display: flex;
`;

const BackNavigator = styled(NavLink)`
  font-size: 14px;
  font-weight: 500;
  color: #858585;
  height: 70px;

  position: relative;
  left: -60px;
  top: 28px;
  svg,
  span {
    vertical-align: middle;
  }

  svg {
    margin-right: 8px;
  }
`;

export default withAdminPrivilege(CompanySettings);
