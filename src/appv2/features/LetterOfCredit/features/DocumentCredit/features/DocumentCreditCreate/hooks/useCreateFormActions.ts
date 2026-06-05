import { useCallback, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import { FlowApplicationDraft } from 'src/types';
import { useFormAction } from '../../../hooks';
import { UseFormAction } from '../../../hooks/useFormAction';
import { updateFlowdata } from '../../../redux';

type UseCreateFormActions = UseFormAction & {
  revertMode: () => void;
};

export default (): UseCreateFormActions => {
  const [dispatch] = useAppDispatch();
  const formActions = useFormAction();

  const revertMode = useCallback(() => {
    dispatch(
      updateFlowdata({
        flow: FlowApplicationDraft.CREATE_APPLICATION,
        flowPrev: undefined,
        flowDraft: undefined
      })
    );
  }, [dispatch]);

  return useMemo(
    () => ({
      ...formActions,
      revertMode
    }),
    [formActions, revertMode]
  );
};
