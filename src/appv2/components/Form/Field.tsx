import React from 'react';
import {
  ChangeEvent,
  Children,
  ComponentProps,
  PropsWithChildren,
  useCallback,
  useMemo
} from 'react';
import { useTheme } from 'styled-components';
import {
  Box,
  BoxExtendedProps,
  CheckBox,
  FormField,
  FormFieldExtendedProps
} from '@contour/ui-templates/components';
import { DataAttributeKey } from 'src/types';
import * as Inputs from './inputs';
import { usePanelContext } from './FormPanel';
import { FormFieldMetadata, FormFieldType, FormFieldTypeType } from './types';
import FieldNestedBox from './FieldNestedBox';
import { useFieldState, useFieldNestedFieldsState } from './hooks';
import { useFormContext } from './Form';
import { FieldDiffWarningAlert } from './FieldDiffWarning';

type FieldProps = PropsWithChildren<
  FormFieldExtendedProps & {
    input: FormFieldMetadata &
      ComponentProps<(typeof Inputs)[FormFieldMetadata['type']]> & {
        [key: DataAttributeKey]: any;
      };
    defaultShowNested?: boolean;
    nestedContainerProps?: BoxExtendedProps;
    onToggledNested?: (state: boolean) => void;
  }
>;

// Remove border for field types below
const borderLessField: FormFieldTypeType[] = [
  FormFieldType.CheckBox,
  FormFieldType.CheckBoxGroup,
  FormFieldType.RadioButtonGroup,
  FormFieldType.FileInput,
  FormFieldType.StaticText
];

/** Type no allow to be StaticText
 * @deprecated conditional rendering of `StaticText` in respective component.
 */
const notRequiredStaticText: FormFieldTypeType[] = [
  FormFieldType.RadioButton,
  FormFieldType.RadioButtonGroup,
  FormFieldType.CheckBox,
  FormFieldType.CheckBoxGroup,
  FormFieldType.CurrencyInput,
  FormFieldType.NumberInput,
  FormFieldType.FileInput,
  FormFieldType.DateInput,
  FormFieldType.PercentageInput,
  FormFieldType.HiddenInput,
  FormFieldType.TextArea
];

// Use inline label
const notRequiredFormFieldLabel: FormFieldTypeType[] = [
  FormFieldType.RadioButton,
  FormFieldType.CheckBox
];

const notRequiredDiffWarning: FormFieldTypeType[] = [
  FormFieldType.CheckBox,
  FormFieldType.CheckBoxGroup
];

// Requires required props
const requiresRequiredProp: FormFieldTypeType[] = [FormFieldType.Select];

const Field = ({
  children,
  input,
  nestedContainerProps,
  onToggledNested,
  defaultShowNested,
  onChange,
  ...fieldProps
}: FieldProps) => {
  const {
    type: typeProp,
    name,
    label,
    options,
    valueDefault: valueDefaultProp,
    readOnly: readOnlyProp,
    disabled: disabledProp,
    tracked: trackedProp,
    required,
    validate,
    help,
    inline,
    ...rest
  } = input;
  const theme = useTheme();
  const { useFormValueDefault, hideLengthRestriction } = useFormContext();
  const { usePanelMapping } = usePanelContext();
  const valueDefault = useFormValueDefault(name, valueDefaultProp);
  const [revealNested, setRevealNested] = useFieldNestedFieldsState({
    defaultState: defaultShowNested,
    name,
    value:
      typeProp === FormFieldType.CheckBox ? (rest.value as boolean) : undefined
  });

  usePanelMapping({
    fieldName: name
  });

  const { readOnly, disabled, tracked } = useFieldState({
    readOnly: readOnlyProp,
    disabled: disabledProp,
    tracked: trackedProp
  });

  const handleNestedReveal = useCallback(
    (nestedState: ChangeEvent<HTMLInputElement>) => {
      if (readOnly) {
        nestedState.preventDefault();
        return;
      }
      const checkedValue = nestedState.target.checked;
      setRevealNested(checkedValue);
      onToggledNested?.(checkedValue);
    },
    [onToggledNested, setRevealNested, readOnly]
  );

  // If form context is read-only, type should be StaticText,
  // except for type in notRequiredStaticText.
  const type = useMemo(
    () =>
      readOnly && !notRequiredStaticText.includes(typeProp)
        ? FormFieldType.StaticText
        : typeProp,
    [typeProp, readOnly]
  );

  // Input component specific props.
  const inputProps = useMemo(() => {
    let props = {};

    if (readOnly && typeProp === FormFieldType.PasswordInput) {
      props = { ...props, mask: true };
    }

    if (requiresRequiredProp.includes(typeProp)) {
      props = {
        ...props,
        required
      };
    }

    return props;
  }, [readOnly, required, typeProp]);

  // Customisation of field style props.
  const { margin: formFieldMargin, ...formFieldProps } = useMemo(() => {
    let ffProps = { margin: { bottom: 'large' }, ...fieldProps };

    if (borderLessField.includes(type) || readOnly) {
      ffProps = {
        ...ffProps,
        focusIndicator: false,
        contentProps: { ...(ffProps?.contentProps ?? {}), border: false }
      };
    }

    return ffProps;
  }, [fieldProps, readOnly, type]);

  const hideDiffWarning = useMemo(
    () => !tracked || notRequiredDiffWarning.includes(type),
    [tracked, type]
  );

  // Decide if inline label should be used
  // eslint-disable-next-line prefer-const
  let [fieldLabel, formFieldLabel] = useMemo(() => {
    const isFormFieldLabelNotRequired =
      notRequiredFormFieldLabel.includes(type);
    const labels = ['', label];
    isFormFieldLabelNotRequired && labels.reverse();
    return labels;
  }, [label, type]);

  const fieldInputProps = useMemo(() => {
    if (
      hideLengthRestriction &&
      rest?.config?.allowFieldLengthRestrictionToggle
    ) {
      const config = { ...rest.config };
      delete config.maxLength;
      delete config.maxLine;
      return { ...rest, config };
    }
    return rest;
  }, [hideLengthRestriction, rest]);

  const InputComponent = Inputs[type];

  const hasChildren = useMemo(() => {
    let count = 0;
    Children.forEach(children, child => {
      if (!!child) {
        count += 1;
      }
    });
    return count > 0;
  }, [children]);

  if (hasChildren && formFieldLabel) {
    formFieldLabel = (
      <CheckBox
        disabled={disabled}
        readOnly={readOnly}
        checked={revealNested}
        label={formFieldLabel}
        onChange={handleNestedReveal}
      />
    );
  }

  let fieldContent = (
    <InputComponent
      name={name}
      valueDefault={valueDefault}
      label={fieldLabel}
      options={options || []}
      disabled={disabled}
      readOnly={readOnly}
      tracked={tracked}
      /* TODO: temp escape from reality :) */
      {...(fieldInputProps as any)}
      {...inputProps}
    />
  );

  if (type !== FormFieldType.HiddenInput) {
    fieldContent = (
      <FormField
        {...formFieldProps}
        margin="none"
        key={name}
        name={name}
        label={formFieldLabel}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        validate={validate}
        info={help}
        onChange={e => {
          if (type === FormFieldType.CheckBox && hasChildren) {
            handleNestedReveal(e);
          }
          if (onChange) onChange(e);
        }}
      >
        {fieldContent}
      </FormField>
    );
  }

  fieldContent = (
    <FieldDiffWarningAlert
      hide={hideDiffWarning}
      readonly={readOnly}
      field={{ name, label, options, type: typeProp }}
      alertBox={{ margin: { top: 'xsmall' } }}
      box={{
        margin: hasChildren ? undefined : formFieldMargin,
        flex: inline ? false : { grow: 1, shrink: 1 }
      }}
    >
      {fieldContent}
    </FieldDiffWarningAlert>
  );

  if (hasChildren) {
    fieldContent = (
      /** @todo update theme object */
      <Box margin={formFieldMargin || theme.formField?.margin}>
        {fieldContent}
        {revealNested && (
          <FieldNestedBox {...nestedContainerProps}>{children}</FieldNestedBox>
        )}
      </Box>
    );
  }

  return fieldContent;
};

export default Field;
