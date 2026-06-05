import React, { Component } from 'react';
import { withTranslation } from 'react-i18next';
import PhoneInput from 'react-phone-number-input';
import autobind from 'src/app/decorators/autobind';
import styled from 'styled-components';

import BaseSelect from './BaseSelect';
import countryList from './Country/countryList.json';
import Label from './Label';

const unique = arr => [...new Set(arr)];

const options = unique(countryList.map(country => country.phoneCountryCode))
  .map(code => ({ value: code, label: `+${code}` }))
  .sort((a, b) => {
    if (a.value < b.value) {
      return -1;
    } else if (a.value > b.value) {
      return 1;
    } else {
      return 0;
    }
  });

class PhoneNumber extends Component {
  changeValue(fieldName) {
    return value => {
      this.props.onChange({
        ...this.props.value,
        [fieldName]: value
      });
    };
  }

  render() {
    const { metaData, value = {}, disabled, t } = this.props;
    const { phoneCountryCode = null, phoneNumber = '' } = value;
    const countryCodeLabel = t(
      'components.Form.common.PhoneNumber.label.countryCode',
      { label: t(metaData.label) }
    );
    const phoneNumberLabel = t(
      'components.Form.common.PhoneNumber.label.phoneNumber',
      { label: t(metaData.label) }
    );

    return (
      <div className="is-flex">
        <CountryCodeSelectContainer data-testid={countryCodeLabel}>
          <Label htmlFor={`${metaData.name}-country-code`} isHidden>
            {countryCodeLabel}
          </Label>
          <BaseSelect
            {...this.props}
            id={`${metaData.name}-country-code`}
            value={phoneCountryCode}
            onChange={this.changeValue('phoneCountryCode')}
            options={options}
          />
        </CountryCodeSelectContainer>
        <div data-testid={phoneNumberLabel} className="is-flex-1">
          <Label htmlFor={`${metaData.name}-phone-number`} isHidden>
            {phoneNumberLabel}
          </Label>
          <StyledPhoneInput
            id={`${metaData.name}-phone-number`}
            className="lc-form-input"
            value={phoneNumber}
            onChange={this.changeValue('phoneNumber')}
            autoComplete="off"
            disabled={disabled}
            placeholder={metaData.placeholder}
            smartCaret={false}
          />
        </div>
      </div>
    );
  }
}

const StyledPhoneInput = styled(PhoneInput)`
  width: 100%;
`;

const CountryCodeSelectContainer = styled.div`
  width: 120px;
`;

export default withTranslation()(autobind(PhoneNumber));
