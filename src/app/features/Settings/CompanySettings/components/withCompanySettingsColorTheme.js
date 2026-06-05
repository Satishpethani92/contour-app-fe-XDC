import React from 'react';

const withCompanySettingsColorTheme = BaseComponent => {
  return class WithThemeComponent extends React.Component {
    constructor(props) {
      super(props);
    }

    render() {
      return (
        <BaseComponent
          primaryColor="#002355"
          secondaryColor="#FFFFFF"
          {...this.props}
        />
      );
    }
  };
};

export default withCompanySettingsColorTheme;
