import { useCallback, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import { useFormAction } from '../../../hooks';
import { UseFormAction } from '../../../hooks/useFormAction';
import { resetFormFlow } from '../redux';

type UseLatestFormActions = Omit<UseFormAction, 'goBack'> & {
  revertMode: (withData?: boolean) => void;
  goBack: () => void;
};

export default (): UseLatestFormActions => {
  const [dispatch] = useAppDispatch();
  const { goBack: commonGoBack, ...formActions } = useFormAction();

  const revertMode = useCallback(() => {
    dispatch(resetFormFlow());
  }, [dispatch]);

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
