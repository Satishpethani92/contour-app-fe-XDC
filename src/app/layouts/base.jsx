import React from 'react';

export class LayoutBase extends React.Component {
  constructor(props) {
    super(props);
    this.$state = {
      classList: []
    };
  }

  componentDidMount() {
    if (this.props.className && typeof this.props.className === 'string') {
      this.setState({
        classList: this.props.className.split(' ')
      });
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.className && typeof nextProps.className === 'string') {
      this.setState({
        classList: nextProps.className.split(' ')
      });
    }
  }

  getState() {
    return this.$state;
  }

  getClassList() {
    return this.state.classList;
  }

  getClassName() {
    return this.state.classList.join(' ');
  }
}
