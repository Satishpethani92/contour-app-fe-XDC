import React from 'react';

import { LayoutBase } from './base';

export class Row extends LayoutBase {
  constructor(props) {
    super(props);
    this.state = this.getState();
  }

  render() {
    let classes = this.getClassName();
    return <div className={`vt-row ${classes}`}>{this.props.children}</div>;
  }
}
