import { makeUrlBuilder } from 'src/appv2/utils/url';
import { EssDocsCustomer } from 'src/types';
import http from './http';

export type EssDocsCustomersResponse = {
  [key: string]: EssDocsCustomer;
};

const PATH = '/vendor';

const essDocsUrl = makeUrlBuilder`${PATH}/essdocs/${'type'}`;

export const getEssDocsCustomers = () => {
  return http.get<EssDocsCustomersResponse>(essDocsUrl({ type: 'customers' }));
};
