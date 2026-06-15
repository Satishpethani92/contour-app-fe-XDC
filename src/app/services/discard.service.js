import { DiscardApplication } from 'Components/Common/DiscardApplication';
import React from 'react';
import ReactDOM from 'react-dom';
import { $expose } from 'Tools';

class DiscardService {
  confirm = (callback = () => {}) => {
    const onClick = result => {
      this.close();
      callback(result);
    };

    ReactDOM.render(
      React.createElement(DiscardApplication, { callback: onClick }, null),
      document.getElementById('overlap')
    );
  };

  close = () => {
    ReactDOM.unmountComponentAtNode(document.getElementById('overlap'));
  };
}

const discardService = new DiscardService();
$expose('discardService', discardService);
export { discardService };
