import { get, merge, set } from 'lodash';
import React from 'react';

/**
 * @description
 * This is a new form-base for DP forms
 * To inherit this form, there're a few things need to be aligned.
 *
 * @example
 * 1) The data schema of state
 *      this.state = {
 *          // "data" is where form data is.
 *          data: {
 *              field_one: string,
 *              field_two: {
 *                  sub_field_one: string,
 *                  sub_field_two: {
 *                      grand_field: string
 *                  }
 *              }
 *          }
 *          // "pattern" is where those data's configurations are, it HAS to flatten the data structure (for for-loop use);
 *          // So far it only supports "optional", "rule" and "hints".
 *          //  a)  optional, if this field is optional
 *          //  b)  rule, Regex patterns, for validating the field
 *          //  c)  hints, provides different types of error message rather than just showing "This field is required"
 *          pattern: {
 *              "field_one": { optional: boolean, rule: Regex, hints: string|null },
 *              "field_two.sub_field_one": { optional: boolean, rule: Regex, hints: string|null },
 *              "field_two.sub_field_two.grand_field": { optional: boolean, rule: Regex, hints: string|null },
 *          }
 *      }
 *
 * @class
 * @public
 * @author Jacky W
 */
export default class DPFormBase extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.setState({
      data: merge(this.state.data, this.props.value),
      disabled: this.props.disabled
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.value) {
      this.setState({
        data: merge(this.state.data, nextProps.value),
        disabled: nextProps.disabled
      });
    }
  }

  onStateChange = (stateName, value) => {
    let newState = set({ ...this.state }, stateName, value);
    this.setState({ ...newState });
  };

  onDataChange = (fieldName, event) => {
    const value = event.target.value === '' ? null : event.target.value;
    let data = set({ ...this.state.data }, fieldName, value);
    this.setState({ data });
  };

  validate = () => {
    let missingItems = [];
    let pattern = merge({}, this.state.pattern);

    for (let key in pattern) {
      let value = get(this.state.data, key);
      value = value ? value.toString() : '';
      let patternOption = pattern[key];

      if (value.length > 0) {
        if (patternOption.rule.test(value) === false) {
          patternOption.hints = 'Invalid value';
          if (patternOption.label) {
            patternOption.hints = patternOption.label + ' is invalid';
          }
        } else {
          patternOption.hints = null;
        }
      } else {
        if (patternOption.optional === false) {
          patternOption.hints = 'This field is required';
          if (patternOption.label) {
            patternOption.hints = patternOption.label + ' is required';
          }
          missingItems.push(key);
        }
      }
    }

    return { missingItems, pattern };
  };
}
