import React, { useEffect, useState, useCallback, useRef } from 'react';

type UseStateMounted = <S>(
  initialState: S | (() => S)
) => [S, React.Dispatch<React.SetStateAction<S>>];

/**
 * @description
 *
 * Like React's [useState](https://reactjs.org/docs/hooks-reference.html#usestate)
 * but it makes sure the component that uses this hook is mounted when updating state.
 */
const useStateMounted: UseStateMounted = initialState => {
  const mounted = useRef(false);
  const [state, setInternalState] = useState(initialState);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const setState = useCallback(
    value => {
      mounted.current && setInternalState(value);
    },
    [mounted]
  );
  return [state, setState];
};

export default useStateMounted;
