import React from 'react';
import styled, { css } from 'styled-components';

const Wrapper = styled.div`
  ${props =>
    !props.isShowingMoreTemplates &&
    css`
      height: 261px;
      overflow: hidden;
    `}
`;

class HorizontalList extends React.Component {
  constructor(props) {
    super(props);
    this.ref = React.createRef();
  }

  componentDidMount() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.handleResize);
  }

  handleResize = () => {
    this.props.onWidthResize(this.ref.current.offsetWidth);
  };

  render() {
    const { onWidthResize, children, ...restProps } = this.props;
    return (
      <Wrapper ref={this.ref} {...restProps}>
        {children}
      </Wrapper>
    );
  }
}

export default HorizontalList;
