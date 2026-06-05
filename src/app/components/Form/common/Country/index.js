import React, { Component } from 'react';

import BaseSelect from '../BaseSelect';

import countryList from './countryList.json';

const options = countryList.map(country => ({
  value: country.name,
  label: country.name
}));

class Country extends Component {
  render() {
    return <BaseSelect {...this.props} options={options} />;
  }
}

export default Country;
