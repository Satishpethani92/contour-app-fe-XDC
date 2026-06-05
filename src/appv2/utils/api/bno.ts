import { BNOCacheStatus } from 'src/types';

export function getOldestExpiredCache(...params: BNOCacheStatus[]) {
  return params
    .filter(x => x.cacheExpired)
    .sort((a, b) => a.cacheLastUpdatedTime - b.cacheLastUpdatedTime)[0];
}

export default getOldestExpiredCache;
