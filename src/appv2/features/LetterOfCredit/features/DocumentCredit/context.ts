import { createContext, Dispatch, SetStateAction, useContext } from 'react';
import { UserPartyType } from 'src/types';
import { FormFlowMetadata } from './form';

export type DocumentCreditContextType = {
  formConfig?: FormFlowMetadata;
  formReceivers?: UserPartyType | UserPartyType[];
  formFlowsEditable?: string[];
};

export const DocumentCreditContext = createContext<
  DocumentCreditContextType & {
    setContext: Dispatch<SetStateAction<DocumentCreditContextType>>;
  }
>({
  setContext: () => {}
});

export const useDocumentCreditContext = () => useContext(DocumentCreditContext);
