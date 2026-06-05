import React, { Component, Fragment } from 'react';
import autobind from 'src/app/decorators/autobind';

import FormUtils from '../../utils/FormUtils';

import Field from './Field';

class FieldSet extends Component {
  shouldComponentUpdate(nextProps) {
    return (
      nextProps.value !== this.props.value ||
      nextProps.disabled !== this.props.disabled ||
      nextProps.currentStatus !== this.props.currentStatus ||
      nextProps.errors !== this.props.errors ||
      nextProps.metaData !== this.props.metaData
    );
  }

  changeValue(fieldName) {
    return value => this.props.onChange({ fieldName, value });
  }

  render() {
    const {
      metaData,
      role,
      currentStatus,
      value = {},
      previousValue = {},
      errors = {},
      disabled,
      highlightDiff,
      isHighlight,
      fieldRegistry,
      renderFieldContainer,
      renderRowContainer: RowContainer,
      renderFieldSetContainer
    } = this.props;

    const { label, properties } = metaData;

    let FieldSetContainer = Fragment;
    let containerProps = {};
    if (renderFieldSetContainer) {
      FieldSetContainer = renderFieldSetContainer;
      containerProps.header = label;
    }

    return (
      FormUtils.canView(metaData, role, currentStatus) && (
        <FieldSetContainer {...containerProps}>
          {FormUtils.groupFieldsIntoRows(properties).map((row, index) => (
            <RowContainer key={index}>
              {row.map((item, index) => (
                <Field
                  key={`${item.name}_${index}` || index}
                  metaData={item}
                  role={role}
                  currentStatus={currentStatus}
                  value={value[item.name]}
                  previousValue={previousValue[item.name]}
                  errors={errors[item.name]}
                  disabled={disabled}
                  onChange={this.changeValue(item.name)}
                  highlightDiff={highlightDiff}
                  isHighlight={isHighlight}
                  fieldRegistry={fieldRegistry}
                  renderFieldContainer={renderFieldContainer}
                />
              ))}
            </RowContainer>
          ))}
        </FieldSetContainer>
      )
    );
  }
}

export default autobind(FieldSet);
