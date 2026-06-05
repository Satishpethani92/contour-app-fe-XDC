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
const useStateMounted: UseStateMounted = <S>(initialState: S | (() => S)) => {
  const mounted = useRef(false);
  const [state, setInternalState] = useState(initialState);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const setState = useCallback(
    (value: React.SetStateAction<S>) => {
      mounted.current && setInternalState(value);
    },
    [] // mounted is a ref and doesn't need to be in the dependency array
  );
  return [state, setState];
};

export default useStateMounted;
