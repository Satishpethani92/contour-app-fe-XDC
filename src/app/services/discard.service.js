import { DiscardApplication } from 'Components/Common/DiscardApplication';
import React from 'react';
import {
  renderIntoContainer,
  unmountRoot
} from 'src/app/utils/react18RootManager';
import { $expose } from 'Tools';

class DiscardService {
  confirm = (callback = () => {}) => {
    const onClick = result => {
      this.close();
      callback(result);
    };

    renderIntoContainer(
      React.createElement(DiscardApplication, { callback: onClick }, null),
      document.getElementById('overlap')
    );
  };

  close = () => {
    unmountRoot(document.getElementById('overlap'));
  };
}

const discardService = new DiscardService();
$expose('discardService', discardService);
export { discardService };
