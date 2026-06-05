import isEqual from 'lodash/isEqual';
import React from 'react';
import styled from 'styled-components';

export default class NotificationBasic extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      show: true,
      isChildrenVisible: true
    };

    this.toggleChildren = this.toggleChildren.bind(this);
    this.hide = this.hide.bind(this);
  }

  // force re-show if new errors/discrepancies appears
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (!isEqual(this.props, nextProps)) {
      this.setState({
        show: true
      });
    }
  }

  hide() {
    this.setState({
      show: false
    });
  }

  toggleChildren() {
    this.setState(state => ({
      isChildrenVisible: !state.isChildrenVisible
    }));
  }

  render() {
    if (this.state.show === false) {
      return null;
    }

    let className = 'dp-notification';
    switch (this.props.type) {
      case 'danger':
        className += ' is-danger';
        break;
      case 'warning':
        className += ' is-warning';
        break;
      case 'success':
        className += ' is-success';
        break;
      case 'info':
        className += ' is-info';
        break;
      case 'reference':
        className += ' is-reference';
        break;
    }

    return (
      <div
        data-testid={`${this.props.type}-notification`}
        className="dp-notification-basic"
      >
        <div className={className + ' ' + this.props.className}>
          {!this.props.hideClose && this.props.type !== 'danger' && (
            <button
              data-testid="close"
              className="delete"
              onClick={this.hide}
            />
          )}
          {this.props.header && (
            <HeaderContainer onClick={this.toggleChildren}>
              {this.props.header}
            </HeaderContainer>
          )}
          {this.state.isChildrenVisible && this.props.children && (
            <Container>{this.props.children}</Container>
          )}
        </div>
      </div>
    );
  }
}

const Container = styled.div`
  padding: 12px 16px;
`;

const HeaderContainer = styled(Container)`
  border-radius: 0 0 9px 0;
  border-bottom: solid rgba(20, 20, 20, 0.1) 2px;
`;
