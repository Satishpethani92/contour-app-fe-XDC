import { isEqual } from 'lodash';
import React, { Component } from 'react';
import { withTranslation } from 'react-i18next';
import { classNames } from 'Services';
import styled from 'styled-components';

import FormUtils from '../../utils/FormUtils';
import FieldHintIcon from '../Common/FieldHintIcon';

import FieldNotification from './common/FieldNotification';
import Label from './common/Label';

class Field extends Component {
  shouldComponentUpdate(nextProps) {
    return (
      nextProps.value !== this.props.value ||
      nextProps.disabled !== this.props.disabled ||
      nextProps.currentStatus !== this.props.currentStatus ||
      nextProps.errors !== this.props.errors ||
      nextProps.t !== this.props.t // this is the way to detect language change, checking i18n.language does not work
    );
  }

  render() {
    const {
      value,
      previousValue,
      metaData,
      role,
      currentStatus,
      errors,
      disabled,
      highlightDiff = false,
      isHighlight = false,
      fieldRegistry,
      t
    } = this.props;

    const Component = fieldRegistry.getComponent(metaData.component);
    const isDisabled =
      disabled || !FormUtils.canInput(metaData, role, currentStatus);
    const isChanged = !isEqual(value, previousValue);
    const highlight =
      isHighlight && FormUtils.canInput(metaData, role, currentStatus);

    const inputClassName = classNames({
      'is-changed': !metaData.disableHighlight && highlightDiff && isChanged
    });

    const FieldContainer = this.props.renderFieldContainer;

    return (
      FormUtils.canView(metaData, role, currentStatus) && (
        <FieldContainer
          data-testid={t(metaData.label)}
          metaData={metaData}
          errors={errors}
          highlight={highlight}
        >
          <LabelContainer>
            {metaData.label && (
              <>
                <Label
                  data-label={metaData.name}
                  htmlFor={metaData.name}
                  isHidden={metaData.hiddenLabel}
                >
                  {t(metaData.label)}
                </Label>
                {!metaData.hiddenLabel && <span>&nbsp;</span>}
              </>
            )}
            {metaData.subLabel &&
              !(isDisabled && metaData.subLabelHiddenInDisabled) && (
                <Label color={metaData.subLabelColor}>
                  {metaData.subLabel}
                </Label>
              )}
            {!metaData.disableHighlight && highlightDiff && isChanged && (
              <FieldNotification
                value={value}
                previousValue={previousValue}
                fieldLabel={metaData.label}
              />
            )}
            {errors && <FieldHintIcon type="danger" />}
          </LabelContainer>
          <Component
            {...this.props}
            className={inputClassName}
            disabled={isDisabled}
          />
        </FieldContainer>
      )
    );
  }
}

const LabelContainer = styled.div`
  display: flex;
  position: relative;

  .lc-form-label-alert {
    right: 0;
  }
`;

export default withTranslation()(Field);
