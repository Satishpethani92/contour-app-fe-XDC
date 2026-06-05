import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AppThunkAction, useAppDispatch } from 'src/store';
import { isReadySelector } from '../redux';
export { Feature } from 'src/appv2/utils/version';

export default <T, U>(action: AppThunkAction<T, U>) => {
  const isReady = useSelector(isReadySelector);
  const [dispatch, pending] = useAppDispatch({ start: true });

  useEffect(() => {
    isReady && dispatch(action);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  return pending;
};
