import moment from 'moment-timezone';
import React, { Component } from 'react';
import DatePicker from 'react-datepicker';
import autobind from 'src/app/decorators/autobind';
import styled from 'styled-components';

// eslint-disable-next-line import/extensions
import datetimeUtils from '../../../utils/guarantee/datetime';

class BaseDatePicker extends Component {
  changeValue(value) {
    if (value) {
      this.props.onChange(datetimeUtils.dateToDateString(value));
    } else {
      this.props.onChange('');
    }
  }

  render() {
    const { metaData, value, disabled } = this.props;
    let extraProps = {};

    // afterDate has higher priority than afterNow
    if (metaData.afterNow) {
      extraProps.minDate = moment(datetimeUtils.getNowInDate())
        .add(1, 'd')
        .toDate();
    }
    if (metaData.afterDate) {
      extraProps.minDate = moment(
        datetimeUtils.dateStringToMoment(metaData.afterDate)
      )
        .add(1, 'd')
        .toDate();
    }

    // beforeDate has higher priority than beforeNow
    if (metaData.beforeNow) {
      extraProps.maxDate = moment(datetimeUtils.getNowInDate())
        .subtract(1, 'd')
        .toDate();
    }
    if (metaData.beforeDate) {
      extraProps.maxDate = moment(
        datetimeUtils.dateStringToMoment(metaData.beforeDate)
      )
        .subtract(1, 'd')
        .toDate();
    }

    return (
      <Container>
        <DatePicker
          id={metaData.name}
          dateFormat="yy/MM/dd"
          selected={datetimeUtils.dateStringToDate(value)}
          onChange={this.changeValue}
          disabled={disabled}
          placeholderText={metaData.placeholder}
          {...extraProps}
        />
      </Container>
    );
  }
}

const Container = styled.div`
  position: relative;

  .react-datepicker-popper {
    width: 100%;
  }

  .react-datepicker-wrapper .react-datepicker__input-container input {
    height: 42px;
    width: 100%;
    display: block;
    padding-left: 10px;
    padding-right: 10px;
    border-radius: 3px;
    border: solid 1px #dde3e8;
    font-size: 14px;

    &:disabled {
      border: none;
      border-bottom: 1px solid #cccccc;
    }
  }

  .date-picker-placeholder {
    color: #d6d6d6;
    cursor: default;
    user-select: none;
  }
`;

export default autobind(BaseDatePicker);
