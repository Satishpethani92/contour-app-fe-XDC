/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import React, {
  PropsWithChildren,
  useImperativeHandle,
  useRef,
  forwardRef,
  RefAttributes,
  useCallback,
  useMemo,
  useContext,
  useState,
  useEffect
} from 'react';
import { useDispatch } from 'react-redux';
import {
  Form as FM,
  FormProps as FMProps
} from '@contour/ui-templates/components';
import { notifyValidationError } from './redux';

type FormContextType = {
  readOnly?: boolean;
  disabled?: boolean;
  tracked?: boolean;
  trackable?: boolean;
  noSpy?: boolean;
  container?: string;
  hideLengthRestriction?: boolean;
  preview?: boolean;
  useFormValueDefault: (name: any, value: any) => any;
};

export const FormContext = React.createContext<FormContextType>({
  useFormValueDefault: () => {}
});

export const useFormContext = () => useContext(FormContext);

export type FormProps<T> = FMProps<T> &
  Omit<FormContextType, 'useFormValueDefault'> & {
    valueDefault?: T;
  };

export type FormElement = HTMLFormElement & {
  submit: () => void;
  reset: () => void;
};

export type FormValidationResult = {
  errors: Record<string, any>;
  infos: Record<string, any>;
  valid: boolean;
};

const Form: <T>(
  props: PropsWithChildren<FormProps<T>> & RefAttributes<FormElement>
) => React.ReactElement | null = forwardRef(
  (
    {
      readOnly = false,
      disabled = false,
      tracked = false,
      hideLengthRestriction = false,
      noSpy = false,
      container,
      valueDefault: valueDefaultProp,
      children,
      onValidate,
      preview,
      ...props
    },
    ref
  ) => {
    const dispatch = useDispatch();
    const submitButtonRef = useRef<HTMLButtonElement>(null);
    const resetButtonRef = useRef<HTMLButtonElement>(null);
    const [valueDefault, setValueDefault] = useState(valueDefaultProp);
    const formContextValue = useMemo<FormContextType>(
      () => ({
        readOnly,
        disabled,
        tracked,
        hideLengthRestriction,
        trackable: !!valueDefault,
        noSpy,
        container,
        preview,
        useFormValueDefault: (name, value) =>
          value || valueDefault?.[name as keyof typeof valueDefault]
      }),
      [
        readOnly,
        disabled,
        tracked,
        hideLengthRestriction,
        valueDefault,
        noSpy,
        preview,
        container
      ]
    );

    useEffect(() => {
      setValueDefault(valueDefaultProp);
    }, [valueDefaultProp]);

    // @ts-ignore
    // TODO: support ref element from `ui-components.Form`.
    useImperativeHandle(ref, () => ({
      submit: () => {
        submitButtonRef.current?.click();
      },
      reset: () => {
        resetButtonRef.current?.click();
      }
    }));

    const handleValidateResult = useCallback(
      (args: FormValidationResult) => {
        onValidate?.(args);
        const { errors } = args;
        if (errors) {
          dispatch(notifyValidationError(errors));
        }
      },
      [dispatch, onValidate]
    );

    return (
      <FM onValidate={handleValidateResult} {...props}>
        <FormContext.Provider value={formContextValue}>
          {children}
        </FormContext.Provider>
        {/* Provides inline button to manipulate form organically. */}
        {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
        <button ref={submitButtonRef} type="submit" hidden />
        {/* eslint-disable-next-line jsx-a11y/control-has-associated-label, react/button-has-type */}
        <button ref={resetButtonRef} type="reset" hidden />
      </FM>
    );
  }
);

export default Form;
