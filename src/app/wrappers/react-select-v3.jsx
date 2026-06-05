import React from 'react';
import reactTriggerChange from 'react-trigger-change';

import Select from '../components/Common/Select';

/**
 * Wrapper for react-select-v3
 * Reason of writting this Wrapper is to make the Custom Element dispatch Native Events
 * @class
 * @public
 */
export default class ReactSelectV3 extends React.Component {
  constructor(props) {
    super(props);
    this.selectInput = React.createRef();
    this.temp = false;
  }

  // Not perfect, at least it works
  onChange(callback, data) {
    let select = this.selectInput.current;
    let option = new Option(data.label, data.value);

    while (select.options.length > 0) {
      select.remove(0);
    }

    select.add(option);
    select.selectIndex = 0;
    reactTriggerChange(select);

    if (callback) {
      callback(data);
    }
  }

  render() {
    let props = { ...this.props };
    let style = {
      position: 'fixed',
      width: '1px',
      height: '1px',
      left: '2000px',
      top: '2000px'
    };
    const selectedOption = this.props.options.find(
      option => option.value === this.props.value
    );

    if (this.props.onChange && typeof this.props.onChange === 'function') {
      let onChangeCallback = this.props.onChange.bind(this);
      props.onChange = this.onChange.bind(this, onChangeCallback);
    } else {
      props.onChange = this.onChange.bind(this, null);
    }

    return (
      <React.Fragment>
        <Select {...props} value={selectedOption} disabled={props.disabled} />
        <select name={this.props.name} style={style} ref={this.selectInput} />
      </React.Fragment>
    );
  }
}
