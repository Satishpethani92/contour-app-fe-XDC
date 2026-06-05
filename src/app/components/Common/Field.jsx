import Textbox from 'Components/Common/Textbox';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { defaultOption, defaultPlaceHolder } from '../../constant/Select';

import { withFieldHint } from './FieldHintWrapper';
import RelativeContainer from './RelativeContainer';
import Select from './Select';

/**
 * Wrapper for normal input fields, contains label and input element.
 *
 * @param { Object }    elementProps Properties needed for this element.
 * @param { boolean | undefined } elementProps.condition determine if the element is shown, undefined means it's showing anyway
 * @param { string }    elementProps.label Label for this field
 * @param { string }    elementProps.element "input" by default, one of "input" and "element"
 * @param { boolean }   [elementProps.hasChange] determine if the element has change, for amendment usage
 * @param { boolean }   [elementProps.hasError] determine if the element has invalid value
 * @param { string }    elementProps.key the property name of this value, very important
 * @param { boolean }   elementProps.disabled determine if the element is disabled
 * @param { any }       elementProps.value the value of this element
 * @param { function }  elementProps.onChange the callback function to ChangeEvent
 * @param { number }    [elementProps.maxLength] this max length of this input
 *
 * @example
 *  <div className="lc-form-row">
 *      <TextField>{{ ...props }}</TextField>
 *  </div>
 */
const BaseTextField = elementProps => {
  const { t } = useTranslation();
  const classList = ['lc-form-input'];
  const col = ['is-'];
  const props = elementProps.children;
  const value = props.value === null ? props.defaultValue || '' : props.value;
  const element = props.element || 'input';

  if (props.className) {
    classList.splice(0, 1, props.className);
  }
  if (props.hasChange) {
    classList.push('is-changed');
  }
  if (props.hasError) {
    classList.push('is-error');
  }
  if (props.col) {
    col.push(props.col);
  } else {
    col.push('12');
  }

  if (props.condition === false) {
    return null;
  }

  return (
    <div className={`vt-col ${col.join('')}`}>
      <RelativeContainer>
        <div className="lc-form-label" data-label={props.key}>
          {t(props.label)}
          {props.renderFieldHintIcon &&
            props.renderFieldHintIcon(elementProps.toggleFieldHint)}
        </div>
        <Textbox
          type="text"
          maxLength={props.maxLength || '128'}
          element={element}
          data-testid={props.key}
          className={classList.join(' ')}
          disabled={props.disabled}
          // defaultValue={ props.defaultValue }
          value={value}
          readOnly={props.readOnly}
          onChange={props.onChange}
          minRows={props.minRows}
          placeholder={props.placeholder}
        />
        {elementProps.isFieldHintOpen &&
          props.renderFieldHintContent &&
          props.renderFieldHintContent(elementProps.toggleFieldHint)}
      </RelativeContainer>
    </div>
  );
};

export const TextField = withFieldHint(BaseTextField);

/**
 *
 * @param { Object } elementProps
 * @param { boolean | undefined } elementProps.condition determine if the element is shown, undefined means it's showing anyway
 * @param { string }    elementProps.key the property name of this value, very important
 * @param { string }    elementProps.label Label for this field
 * @param { boolean }   elementProps.disabled determine if the element is disabled
 * @param { any }       elementProps.value the value of this element
 * @param { Array }     elementProps.options the options for select
 * @param { function }  elementProps.onChange the callback function to ChangeEvent
 * @param { boolean }   [elementProps.hasChange] determine if the element has change, for amendment usage
 * @param { boolean }   [elementProps.hasError] determine if the element has invalid value
 *
 * @example
 *  <div className="lc-form-row">
 *      <SelectField>{{ ...props  }}</SelectField>
 *  </div>
 */
const BaseSelectField = elementProps => {
  const { t } = useTranslation();
  const classList = ['lc-form-input'];
  const col = ['is-'];
  const props = elementProps.children;

  if (props.className) {
    classList.splice(0, 1, props.className);
  }
  if (props.hasChange) {
    classList.push('lc-form-select-changed');
  }
  if (props.hasError) {
    classList.push('is-error');
  }
  if (props.col) {
    col.push(props.col);
  } else {
    col.push('12');
  }

  if (props.condition === false) {
    return null;
  }

  const options =
    Array.isArray(props.options) && props.options.length > 0
      ? props.enableTranslation
        ? props.options.map(({ label, value }) => ({ label: t(label), value }))
        : props.options
      : [];
  if (props.enableDefaultOption) {
    options.unshift(defaultOption);
  }

  return (
    <div className={`vt-col ${col.join('')}`} data-testid={props.key}>
      <RelativeContainer>
        <div className="lc-form-label" data-label={props.key}>
          {t(props.label)}
          {props.renderFieldHintIcon &&
            props.renderFieldHintIcon(elementProps.toggleFieldHint)}
        </div>
        <Select
          placeholder={t(defaultPlaceHolder)}
          isClearable={false}
          backspaceRemovesValue={false}
          className={classList.join(' ')}
          disabled={props.disabled}
          value={props.value}
          options={options}
          onChange={props.onChange}
        />
        {elementProps.isFieldHintOpen &&
          props.renderFieldHintContent &&
          props.renderFieldHintContent(elementProps.toggleFieldHint)}
      </RelativeContainer>
    </div>
  );
};

export const SelectField = withFieldHint(BaseSelectField);
