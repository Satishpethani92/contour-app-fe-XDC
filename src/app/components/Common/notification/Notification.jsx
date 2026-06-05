import React from 'react';
import Sticky from 'react-sticky-fill';

import NotificationBasic from './NotificationBasic';

export default class Notification extends React.Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      <Sticky>
        <div className="dp-notification-container">
          <NotificationBasic {...this.props}></NotificationBasic>
        </div>
      </Sticky>
    );
  }
}
