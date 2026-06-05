import { useDispatch } from 'react-redux';
import { setBNOCacheStatus } from 'src/appv2/modules/app';
import { usePromise } from '../../../../../hooks/usePromise';
import { httpService } from '../../../../../services';

const useFetchAllowedBankSet = isCurrentIdentityBank => {
  const dispatch = useDispatch();
  const [{ isLoading, data = [], error }] = usePromise(async () => {
    if (isCurrentIdentityBank) {
      return [];
    }
    const { contents, ...cacheStatus } =
      await httpService.getPermittedIssuingBanks();
    dispatch(setBNOCacheStatus(cacheStatus));
    return contents;
  });
  return {
    isLoading,
    allowedBankSet: new Set(data),
    error
  };
};

export default useFetchAllowedBankSet;
