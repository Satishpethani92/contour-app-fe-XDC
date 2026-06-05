import { makeUrlBuilder } from 'src/appv2/utils/url';
import {
  BillOfLadingState,
  DataWrapper,
  DocumentsState,
  InvoiceState
} from 'src/types';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';
import http from './http';

const typeByIdAndScopeURL = makeUrlBuilder`/${'type'}/${'scope'}/${'id'}/${'timeline'}`;
const DPType = {
  docs: 'docs',
  billOfLading: 'bol',
  invoices: 'invoice'
};
const DPScope = {
  andOrDraft: 'andOrDraft',
  linearId: 'linearId'
};
const DPTimeline = {
  history: 'history',
  latest: 'latest'
};

export const getDocsLatestById = (id: string) =>
  http.get<DataWrapper<DocumentsState>>(
    typeByIdAndScopeURL({
      type: DPType.docs,
      scope: DPScope.linearId,
      id,
      timeline: DPTimeline.latest
    })
  );

export const getBillOfLadingLatestById = (id: string) =>
  http.get<DataWrapper<BillOfLadingState>>(
    typeByIdAndScopeURL({
      type: DPType.billOfLading,
      scope: DPScope.linearId,
      id,
      timeline: DPTimeline.latest
    })
  );

export const getInvoiceLatestById = (id: string) =>
  http.get<DataWrapper<InvoiceState>>(
    typeByIdAndScopeURL({
      type: DPType.invoices,
      scope: DPScope.linearId,
      id,
      timeline: DPTimeline.latest
    })
  );

export const getLatestDPDocs = (id: string) =>
  getDocsLatestById(id)
    .then(documents => {
      const docsData = dataWrapperData(documents);
      return Promise.all([
        docsData?.billOfLading
          ? getBillOfLadingLatestById(docsData.billOfLading.id).catch(
              () => null
            )
          : Promise.resolve(null),
        docsData?.invoice
          ? getInvoiceLatestById(docsData.invoice.id).catch(() => null)
          : Promise.resolve(null)
      ]).then(([billOfLading, invoice]) => ({
        documents,
        billOfLading,
        invoice
      }));
    })
    .catch(() => ({
      documents: null,
      billOfLading: null,
      invoice: null
    }));
