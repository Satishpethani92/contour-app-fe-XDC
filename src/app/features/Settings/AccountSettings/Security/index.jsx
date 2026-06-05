import React from 'react';
import { useTranslation, withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { Redirect, Route, Switch } from 'react-router-dom';
import { httpService, userService } from 'Services';
import styled from 'styled-components';

import NavLink from '../../../../components/Common/NavLink';
import { Arrow } from '../../components/Elements';
import { StatusWrapper } from '../components/Elements';

import ChangePassword from './ChangePassword';
import MFASettings from './MFASettings';

class AccountSecurity extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isMFAEnabled: userService.isMFAEnabled()
    };
  }

  componentDidMount = async () => {
    if (userService.isSuperAdmin()) {
      const { existing } = await httpService.getMFAStatus();

      if (userService.isMFAEnabled() && existing === 'DISABLE') {
        this.setState({ isMFAEnabled: false });
      }
    }
  };

  render() {
    const { t } = this.props;
    const { isMFAEnabled } = this.state;
    return (
      <>
        <Header>
          <div>{t('common.label.securitySettings')}</div>
        </Header>
        <Switch>
          <Route
            exact
            path="/ui/account/security"
            component={() => <Menu isMFAEnabled={isMFAEnabled} />}
          />
          <Route
            exact
            path="/ui/account/security/password"
            component={ChangePassword}
          />
          {isMFAEnabled && (
            <Route
              exact
              path="/ui/account/security/mfa"
              component={() => <MFASettings isMFAEnabled={isMFAEnabled} />}
            />
          )}
          <Redirect to="/ui/account/security" />
        </Switch>
      </>
    );
  }
}

const Menu = ({ isMFAEnabled }) => {
  const { t } = useTranslation();
  return (
    <>
      <Row to="/ui/account/security/password">
        <div>
          {t('features.UserProfile.PasswordSettings.header.changePassword')}
        </div>
        <Arrow />
      </Row>
      {isMFAEnabled && (
        <Row to="/ui/account/security/mfa">
          <div>{t('features.UserProfile.PasswordSettings.label.mfa')}</div>
          {isMFAEnabled ? (
            <StatusWrapper>
              <SVG src="/assets/svgs/tick-on-solid-circle.svg" />
              {t('common.label.enabled')}
            </StatusWrapper>
          ) : (
            <div>{t('common.label.disabled')}</div>
          )}
          <Arrow />
        </Row>
      )}
    </>
  );
};

const Header = styled.div`
  border-radius: 0 9px 0 0;
  background-color: ${props => props.theme.primary_color};
  position: relative;
  height: 200px;
  width: 100%;
  margin-bottom: 32px;

  div {
    position: absolute;
    left: 32px;
    bottom: 32px;
    font-size: 36px;
    font-weight: bold;
    opacity: 0.2;
    color: white;
  }
`;

const Row = styled(NavLink)`
  padding: 18px 32px;
  display: flex;
  justify-content: space-between;
  box-shadow: inset 0 -1px 0 0 #dde3e8;
  font-size: 14px;
  font-weight: 500;
  color: #4a4a4a;
`;

export default withTranslation()(AccountSecurity);
