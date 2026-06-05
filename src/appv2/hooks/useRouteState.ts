import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

const useRouteState = <T = object>() => {
  const { state } = useLocation<T>();
  return useMemo(() => state, [state]);
};

export default useRouteState;
