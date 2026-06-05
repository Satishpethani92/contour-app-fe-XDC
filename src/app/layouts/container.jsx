import React from 'react';

import { LayoutBase } from './base';

export class Container extends LayoutBase {
  constructor(props) {
    super(props);
    this.state = this.getState();
  }

  render() {
    let classes = this.getClassName();

    return (
      <div className={`vt-container d-block ${classes}`}>
        {this.props.children}
      </div>
    );
  }
}
