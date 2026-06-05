import { RefObject, useCallback, useRef } from 'react';

type UseFormAction = {
  formRef: RefObject<HTMLFormElement>;
  checkFormValidity: (action: () => void) => void;
  triggerFormSubmitModal: () => void;
};
const useFormActions = (): UseFormAction => {
  const formRef = useRef<HTMLFormElement>(null);
  const actionRef = useRef<() => void>();

  /** @description - This function will check if the form is valid by triggering form submit which internally checks validity **/
  const checkFormValidity = useCallback(
    (action: () => void) => {
      actionRef.current = action;
      formRef.current?.submit();
    },
    [formRef]
  );

  /** @description - When the form is valid This function will trigger the form submit modal **/
  const triggerFormSubmitModal = useCallback(() => {
    actionRef.current?.();
  }, [actionRef]);

  return {
    formRef,
    checkFormValidity,
    triggerFormSubmitModal
  };
};

export default useFormActions;
