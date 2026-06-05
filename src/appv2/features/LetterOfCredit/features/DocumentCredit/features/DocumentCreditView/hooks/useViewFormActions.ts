import { useCallback, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import { useFormAction } from '../../../hooks';
import { UseFormAction } from '../../../hooks/useFormAction';
import { resetFormData, resetFormFlow } from '../redux';

type UseViewFormActions = Omit<UseFormAction, 'goBack'> & {
  revertMode: (withData?: boolean) => void;
  goBack: () => void;
};

export default (): UseViewFormActions => {
  const [dispatch] = useAppDispatch();
  const { goBack: commonGoBack, ...formActions } = useFormAction();

  const revertMode = useCallback(
    (withData?: boolean) => {
      if (withData) {
        dispatch(resetFormData());
      }
      dispatch(resetFormFlow());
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
