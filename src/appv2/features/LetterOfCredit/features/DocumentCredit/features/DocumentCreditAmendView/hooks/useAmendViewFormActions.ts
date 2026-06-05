import { useCallback, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import { useFormAction } from '../../../hooks';
import { UseFormAction } from '../../../hooks/useFormAction';
import { resetFormData, resetFormFlow } from '../redux';

type UseAmendViewFormActions = Omit<UseFormAction, 'goBack'> & {
  revertMode: (withData?: boolean) => void;
  goBack: () => void;
};

export default (): UseAmendViewFormActions => {
  const [dispatch] = useAppDispatch();
  const { goBack: commonGoBack, ...formActions } = useFormAction();

  const revertMode = useCallback(
    (withData?: boolean) => {
      dispatch(resetFormFlow());
      if (withData) {
        dispatch(resetFormData());
      }
    },
    [dispatch]
  );

  const goBack = useCallback(
    () => commonGoBack(revertMode),
    [commonGoBack, revertMode]
  );

  return useMemo(
    () => ({
      ...formActions,
      goBack,
      revertMode
    }),
    [formActions, goBack, revertMode]
  );
};
