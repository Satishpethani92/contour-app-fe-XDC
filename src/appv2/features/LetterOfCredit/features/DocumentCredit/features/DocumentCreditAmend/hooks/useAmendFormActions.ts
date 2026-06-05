import { useCallback, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import { FlowAmendment } from 'src/types';
import { useFormAction } from '../../../hooks';
import { UseFormAction } from '../../../hooks/useFormAction';
import { updateFlowdata } from '../../../redux';
import { resetFormData } from '../redux';

type UseCreateFormActions = UseFormAction & {
  revertMode: (withData?: boolean) => void;
};

export default (): UseCreateFormActions => {
  const [dispatch] = useAppDispatch();
  const formActions = useFormAction();

  const revertMode = useCallback(
    (withData?: boolean) => {
      if (withData) {
        dispatch(resetFormData());
      } else {
        dispatch(
          updateFlowdata({
            flow: FlowAmendment.CREATE_AMENDMENT,
            flowPrev: undefined,
            flowDraft: undefined
          })
        );
      }
    },
    [dispatch]
  );

  return useMemo(
    () => ({
      ...formActions,
      revertMode
    }),
    [formActions, revertMode]
  );
};
