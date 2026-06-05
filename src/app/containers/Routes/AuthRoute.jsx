import React from 'react';
import { connect } from 'react-redux';
import { Route, Redirect } from 'react-router-dom';
import { userService } from 'Services';

class AuthRoute extends React.Component {
  constructor(props) {
    super(props);
  }

  hasPermission() {
    const userRole = userService.currentRole;
    console.log('this.hasPermission :: ', this.props);
    return (
      !!this.props.permission ||
      this.props.permission === 'all' ||
      (userRole && this.props.permission.indexOf(userRole) > -1)
    );
  }

  render() {
    const {
      component: Component,
      isReduxInitialized,
      ...restProps
    } = this.props;
    return (
      <Route
        {...restProps}
        render={props =>
          this.hasPermission() ? (
            isReduxInitialized ? (
              <Component {...restProps} {...props} />
            ) : null
          ) : (
            <Redirect to="/" />
          )
        }
      />
    );
  }
}

const mapStateToProps = state => ({
  isReduxInitialized: state.app.initialized
});

export default connect(mapStateToProps)(AuthRoute);
