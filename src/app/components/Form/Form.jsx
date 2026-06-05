import React, { Component } from 'react';
import autobind from 'src/app/decorators/autobind';

class Form extends Component {
  changeValue(fieldSetName) {
    return value => this.props.onChange({ ...value, fieldSetName });
  }

  render() {
    const {
      className,
      metaData,
      role,
      currentStatus,
      formData = {},
      previousFormData = {},
      errors = {},
      disabled,
      highlightDiff,
      fieldRegistry,
      isHighlight
    } = this.props;

    return (
      <form
        className={className}
        data-testid={metaData.name}
        id={metaData.name}
        autoComplete="off"
      >
        <div className="is-flex">
          <div className="vt-col">
            {metaData.properties.map(item => {
              const Component = fieldRegistry.getComponent(item.component);
              return (
                <Component
                  key={item.name}
                  metaData={item}
                  role={role}
                  currentStatus={currentStatus}
                  value={formData[item.name]}
                  previousValue={previousFormData[item.name]}
                  errors={errors[item.name]}
                  disabled={disabled}
                  onChange={this.changeValue(item.name)}
                  highlightDiff={highlightDiff}
                  isHighlight={isHighlight}
                  fieldRegistry={fieldRegistry}
                />
              );
            })}
          </div>
        </div>
      </form>
    );
  }
}

export default autobind(Form);
