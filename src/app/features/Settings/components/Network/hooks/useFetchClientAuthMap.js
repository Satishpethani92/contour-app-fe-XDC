import { usePromise } from '../../../../../hooks/usePromise';
import { httpService } from '../../../../../services';

const fetchClientAuthList = isCurrentIdentityBank => async () =>
  isCurrentIdentityBank ? (await httpService.getAllClientAuths()).local : [];

const useFetchClientAuthMap = isCurrentIdentityBank => {
  const [{ isLoading, data = [], error }] = usePromise(
    fetchClientAuthList(isCurrentIdentityBank)
  );
  return {
    isLoading,
    clientAuthMap: new Map(data.map(it => [it.clientId, it])),
    error
  };
};

export default useFetchClientAuthMap;
