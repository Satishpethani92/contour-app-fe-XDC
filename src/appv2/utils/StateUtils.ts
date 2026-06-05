import { DataWrapper } from 'src/types';

export default {
  isStateTerminated: (state?: DataWrapper<any>) =>
    state?._data?.terminated ?? false
};
