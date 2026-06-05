import React from 'react';

import { LayoutBase } from './base';

export class Col extends LayoutBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.getState(),
      col: this.props.col
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    this.setState({
      col: nextProps.col || this.state.col
    });
  }

  render() {
    let colClassName = 'vt-col';
    let classes = this.getClassName();

    if (this.state.col) {
      colClassName = 'vt-col ' + (this.state.col ? 'is-' + this.state.col : '');
    }

    classes = [classes, colClassName].join(' ').trim();

    return (
      <div data-testid={this.props['data-testid']} className={classes}>
        {this.props.children}
      </div>
    );
  }
}
