import React from 'react';
import { useSelector } from 'react-redux';
import { appCustomizationSelector } from 'src/appv2/modules/app';

import Header from '../../components/Custom/Header';
import HomeMenu, { HomeMenuProps } from '../../components/Custom/HomeMenu';

const withHomeLayout = (BaseComponent: React.FC<any>) => {
  return function HomeLayout({
    homeMenuProps,
    ...rest
  }: {
    [key: string]: any;
    homeMenuProps: HomeMenuProps;
  }) {
    const { logo } = useSelector(appCustomizationSelector) || {};
    return (
      <div className="container-home" data-testid="lclist-container">
        <header className="container-home__header" data-testid="header">
          <img
            className="container-home__logo"
            src={logo}
            alt="logo"
            data-testid="login-logo"
          />
          <Header showHeadingLabel />
        </header>
        <div className="container-home__menu" data-testid="sidemenu">
          <HomeMenu {...homeMenuProps} />
        </div>
        <div className="container-home__main" data-testid="lclist">
          <BaseComponent {...rest} />
        </div>
      </div>
    );
  };
};

export default withHomeLayout;
