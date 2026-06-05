import EventTarget from '@ungap/event-target';
import get from 'lodash/get';
import React from 'react';
import CurrencyFormat from 'react-currency-format';
import { $expose } from 'Tools';

/**
 * props: {
 *      name: string,
 *      value: string,
 *      disabled: boolean | { positive: boolean, negative: boolean },
 *      changed: boolean | { positive: boolean, negative: boolean },
 *      onChange: Function
 * }
 * @public
 * @class
 * @author Jacky Wang
 */
export default class Tolerance extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      positive: '0.00',
      negative: '0.00'
    };
    this.eventTarget = new EventTarget();

    if (this.props.onChange && typeof this.props.onChange === 'function') {
      this.eventTarget.addEventListener('change', this.props.onChange);
    }

    $expose('tolerance', this);
  }

  componentDidMount() {
    if (Array.isArray(this.props.value) && this.props.value.length > 0) {
      this.renewValue(this.props.value);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.value) {
      const positive = nextProps.value[0];
      const negative = nextProps.value[1];

      if (
        positive !== this.state.positive ||
        negative !== this.state.negative
      ) {
        this.renewValue(nextProps.value);
      }
    }
  }

  renewValue(value) {
    const positive = value[0];
    const negative = value[1];
    this.setState({
      positive,
      negative
    });
  }

  onToleranceChange(value, name) {
    this.setState(
      {
        [name]: value
      },
      this.dispatchEvent
    );
  }

  onToleranceBlur = name => () => {
    this.setState(
      {
        [name]: parseFloat(this.state[name]).toFixed(2)
      },
      this.dispatchEvent
    );
  };

  dispatchEvent() {
    let value = [
      this.filterNumberString(this.state.positive, 0, 99.99),
      this.filterNumberString(this.state.negative, 0, 99.99)
    ];
    let event;

    if (typeof Event === 'function') {
      event = new Event('change', { bubbles: true });
    } else {
      event = document.createEvent('Event');
      event.initEvent('change', true, true);
      event.getTarget = () => {
        return this.eventTarget;
      };
    }

    this.eventTarget.value = value;
    this.eventTarget.name = this.props.name;
    this.eventTarget.dispatchEvent(event);
  }

  filterNumberString(numString, min = 0, max = 100) {
    const num = parseFloat(numString);
    if (isNaN(num)) {
      return min.toFixed(2);
    } else {
      if (num < min) {
        return min.toFixed(2);
      } else if (num > max) {
        return max.toFixed(2);
      } else {
        return numString;
      }
    }
  }

  render() {
    let style = {
      position: 'fixed',
      width: '1px',
      height: '1px',
      left: '2000px',
      top: '2000px'
    };
    let onChange = this.props.onChange || (() => {});

    const positiveDisabled =
      typeof this.props.disabled === 'boolean'
        ? this.props.disabled
        : get(this.props, 'disabled.positive', false);
    const negativeDisabled =
      typeof this.props.disabled === 'boolean'
        ? this.props.disabled
        : get(this.props, 'disabled.negative', false);
    const positiveChanged =
      typeof this.props.changed === 'boolean'
        ? this.props.changed
        : get(this.props, 'changed.positive', false);
    const negativeChanged =
      typeof this.props.changed === 'boolean'
        ? this.props.changed
        : get(this.props, 'changed.negative', false);

    // replace 0 with null to not display it
    return (
      <div className="tolerance-container">
        <div className="vt-col is-6">
          <div
            className={`lc-form-tolerance ${
              positiveChanged ? 'is-changed' : ''
            } ${positiveDisabled ? 'lc-form-tolerance-disabled' : ''}`}
          >
            <div className="lc-form-tolerance-icon">+</div>
            <CurrencyFormat
              data-testid="toleranceMax"
              className="lc-form-tolerance-input"
              value={Number(this.state.positive) ? this.state.positive : ''}
              onValueChange={e => this.onToleranceChange(e.value, 'positive')}
              onBlur={this.onToleranceBlur('positive')}
              disabled={positiveDisabled}
              decimalScale={2}
              allowNegative={false}
              thousandSeparator={''}
            ></CurrencyFormat>
            <div className="lc-form-tolerance-icon">%</div>
          </div>
        </div>
        <div className="vt-col is-6">
          <div
            className={`lc-form-tolerance ${
              negativeChanged ? 'is-changed' : ''
            } ${negativeDisabled ? 'lc-form-tolerance-disabled' : ''}`}
          >
            <div className="lc-form-tolerance-icon">-</div>
            <CurrencyFormat
              data-testid="toleranceMin"
              className="lc-form-tolerance-input"
              value={Number(this.state.negative) ? this.state.negative : ''}
              onValueChange={e => this.onToleranceChange(e.value, 'negative')}
              onBlur={this.onToleranceBlur('negative')}
              disabled={negativeDisabled}
              decimalScale={2}
              allowNegative={false}
              thousandSeparator={''}
            ></CurrencyFormat>
            <div className="lc-form-tolerance-icon">%</div>
          </div>
        </div>
        <input
          type="text"
          name={this.props.name}
          style={style}
          ref={this.input}
          onChange={onChange.bind(this)}
        />
      </div>
    );
  }
}
