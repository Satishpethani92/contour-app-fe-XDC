import React from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';

const NavLink = ({ className, disabled, children, ...restProps }) => {
  if (disabled) {
    return <a className={className}>{children}</a>;
  } else {
    return (
      <RouterNavLink className={className} {...restProps}>
        {children}
      </RouterNavLink>
    );
  }
};

export default NavLink;
