import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { disableReturnToWorkspace, enableReturnToWorkspace } from '../redux';

export const useBackToWorkspace = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(enableReturnToWorkspace());
    return () => {
      dispatch(disableReturnToWorkspace());
    };
  }, [dispatch]);
};
