import { useEffect } from 'react';

import { usePromise } from '../../../hooks/usePromise';
import { httpService } from '../../../services';

const useOriginalLoc = locApp => {
  const [{ isLoading, error, data: originalLoc }, run] = usePromise();

  useEffect(() => {
    run(fetchOriginalLoc(locApp));
  }, [locApp, run]);

  return { isLoading, error, originalLoc };
};

const fetchOriginalLoc = locApp => async () => {
  if (Array.isArray(locApp?._data?.locList)) {
    // not all the loc is accessible, need to loop
    for (let i = 0; i < locApp._data.locList.length; i++) {
      const locLinearId = locApp._data.locList[i].id;
      try {
        return await httpService.getLc(locLinearId);
      } catch (e) {
        console.error(locLinearId);
      }
    }
  }

  return null;
};

export default useOriginalLoc;
