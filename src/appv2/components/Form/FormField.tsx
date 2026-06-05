/* eslint-disable @typescript-eslint/ban-ts-comment */
import React from 'react';
import { ComponentProps, PropsWithChildren, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FormFieldExtendedProps as FFProps } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from 'src/appv2/i18n';
import {
  getFieldByIdSelector,
  hasFieldErrorSelector,
  removeValidationError
} from './redux';
import { buildField } from './utils';
import Field from './Field';
import { usePanelContext } from './FormPanel';
import { useFieldState } from './hooks';

type InnerProps = ComponentProps<typeof Field>;

type FormFieldProps = PropsWithChildren<
  FFProps &
    Pick<InnerProps, 'defaultShowNested' | 'nestedContainerProps'> & {
      name: string;
      fieldProps?: Partial<InnerProps['input']>;
    }
>;

/** @todo merge with `Field` component, use `name` prop to decides field from state. */
const FormField = ({
  children,
  name,
  fieldProps,
  onValidate,
  ...rest
}: FormFieldProps) => {
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const { panelId } = usePanelContext();
  const field = useSelector(getFieldByIdSelector(name));
  const hasFieldError = useSelector(hasFieldErrorSelector(panelId, name));
  const inputProps = useMemo(
    // @ts-ignore
    () => ({ ...buildField({ ...field, ...fieldProps }, t) }),
    [field, fieldProps, t]
  );

  const { readOnly } = useFieldState({ readOnly: inputProps.readOnly });

  if (!field) {
    return null;
  }

  return (
    <Field
      input={inputProps}
      {...rest}
      onValidate={
        !readOnly
          ? args => {
              const { error } = args;
              if (!error && hasFieldError) {
                dispatch(removeValidationError({ [name]: true }));
              }
              onValidate?.(args);
            }
          : undefined
      }
    >
      {children}
    </Field>
  );
};

export default FormField;
