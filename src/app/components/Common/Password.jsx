import { get } from 'lodash';
import React from 'react';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';

export default class Password extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isPassword: true
    };
  }

  toggleType() {
    this.setState({
      isPassword: !this.state.isPassword
    });
  }

  render() {
    let password = this.state.isPassword;

    return (
      <StyledPassword className="vt-input-group" hasError={this.props.hasError}>
        <div
          className="vt-input-group-prepend"
          onClick={this.toggleType.bind(this)}
        >
          <span className="vt-input-group-icon">
            {password ? (
              <SVG className="icon ion-eye" src="/assets/svgs/eye.svg"></SVG>
            ) : (
              <SVG
                className="icon ion-eye-disabled"
                src="/assets/svgs/eye-disabled.svg"
              ></SVG>
            )}
          </span>
        </div>
        <StyledInput
          data-testid="password"
          {...get(this.props, 'dataset', {})}
          disabled={this.props.disabled}
          onChange={this.props.onChange}
          value={this.props.value}
          defaultValue={this.props.defaultValue}
          type={password ? 'password' : 'text'}
          className="vt-input login-input"
        />
      </StyledPassword>
    );
  }
}

const StyledPassword = styled.div`
  ${props =>
    props.hasError &&
    css`
      border: solid 1px #f26363;
      border-radius: 3px;
    `}
`;

const StyledInput = styled.input`
  margin: 0;
`;
