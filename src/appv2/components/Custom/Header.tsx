import React from 'react';
import styled from 'styled-components';
import { compose } from '@reduxjs/toolkit';
import SVG from 'react-inlinesvg';
import { connect } from 'react-redux';
import { RouteComponentProps, withRouter } from 'react-router-dom';
import BASE_PATH from '../../constant/BasePath';
import { OneHeading } from '@contour/ui-templates';
import HeaderRight from 'src/appv2/components/HeaderRight';
import {
  IdentitySliceState,
  currentIdentityDisplayNameSelector
} from 'src/appv2/modules/identity';

const BackNavigator = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #858585;
  svg,
  span {
    vertical-align: middle;
  }

  svg {
    margin-right: 8px;
    width: 32px;
    height: 24px;
  }
`;

type HeaderProps = {
  showBack?: boolean;
  showHeadingLabel?: boolean;
  isPad?: boolean;
};

type SliceProps = RouteComponentProps & { currentIdentityName: string };

class Header extends React.Component<HeaderProps & SliceProps> {
  onBackNavigatorClick = () => {
    this.props.history.goBack();
  };

  shouldShowBackNavigator = () => {
    const { showBack = true } = this.props;
    const basePaths = Object.values(BASE_PATH);
    return showBack && !basePaths.includes(this.props.location.pathname);
  };

  render() {
    const { showHeadingLabel = false, currentIdentityName } = this.props;
    const isPad = this.props.isPad ?? true;
    const isShowHeadingLabel =
      showHeadingLabel && !this.shouldShowBackNavigator();

    return (
      <nav className={`navbar contour-navbar${isPad ? ' is-pad' : ''}`}>
        <div className="navbar-left">
          {isShowHeadingLabel && (
            <OneHeading level={3} color="slateGrey">
              {currentIdentityName}
            </OneHeading>
          )}
          {this.shouldShowBackNavigator() && (
            <BackNavigator
              className="page-option has-gap "
              onClick={this.onBackNavigatorClick}
              data-testid="back-navigator"
            >
              <SVG
                src="/assets/svgs/arrow-left-c.svg"
                className="icon ion-arrow-left-c"
              />
            </BackNavigator>
          )}
        </div>
        <div className="navbar-right">
          <div className="navbar-item">
            <HeaderRight />
          </div>
        </div>
      </nav>
    );
  }
}

const mapStateToProps = (state: IdentitySliceState) => ({
  currentIdentityName: currentIdentityDisplayNameSelector(state)
});

const composedHeader = compose<React.ComponentClass<HeaderProps>>(
  withRouter,
  connect(mapStateToProps)
)(Header);

export default composedHeader;
