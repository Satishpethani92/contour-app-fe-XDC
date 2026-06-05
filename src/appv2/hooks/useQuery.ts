import { useCallback, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { Values } from 'src/types';

export const QueryKey = {
  href: 'href',
  msgId: 'msgId',
  template: 'template',
  linear: 'linear',
  email: 'email',
  type: 'type'
} as const;

export type QueryKeyType = Values<typeof QueryKey>;

type UseQuery = [string | undefined, (value?: string | number) => void];

/** @todo expands to multiples query */
const useQuery = (key: QueryKeyType): UseQuery => {
  const {
    location: { search },
    push,
    replace
  } = useHistory();

  const query = useMemo(() => new URLSearchParams(search), [search]);

  const setQuery = useCallback(
    (value?: string | number) => {
      if (value) {
        query.set(key, value.toString());
        push({ search: query.toString() });
      } else {
        query.delete(key);
        replace({ search: query.toString() });
      }
    },
    [query, key, push, replace]
  );

  return useMemo(
    () => [query.get(key) ?? undefined, setQuery],
    [key, query, setQuery]
  );
};

export default useQuery;
