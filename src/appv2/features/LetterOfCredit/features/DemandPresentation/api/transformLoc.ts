import { nameParser } from 'src/app/pipes';
import {
  locStateData,
  locStateProperties,
  locStateBankDCRef
} from 'src/appv2/utils/api/locState';
import { propsPartyInfoByParty } from 'src/appv2/utils/api/stateProperties';
import {
  DataWrapper,
  DocumentType,
  LOCState,
  PartiesAddress,
  UserParty
} from 'src/types';
import {
  DemandPresentationDocumentUI,
  DemandPresentationParticipantDetailsUI
} from '../redux/common';
import { numerizeInvoice } from './transformDocument';

const parsePartyInfo = (
  locState: LOCState | null,
  key: keyof PartiesAddress
) => {
  if (locState) {
    const [party, address] = propsPartyInfoByParty(locState, key);
    return [nameParser.beautify(party), address, party];
  }
  return ['', ''];
};

export const responseToDPParticipantDetails = (
  response: DataWrapper<LOCState>
): DemandPresentationParticipantDetailsUI => {
  const locState = locStateData(response);
  const dcRefs = locStateBankDCRef(response);
  const partyList: (keyof PartiesAddress)[] = [
    'applicant',
    'beneficiary',
    'issuer',
    'advisingBank',
    'availableWithBank',
    'confirmingBank'
  ];

  return {
    ...partyList.reduce(
      (partiesInfo, key) => ({
        ...partiesInfo,
        ...parsePartyInfo(locState, key).reduce((info, value, index) => {
          const infoKey = index
            ? `${key}${index - 1 ? 'Identity' : 'Address'}`
            : key;
          info[infoKey] = value;
          return info;
        }, {})
      }),
      {} as DemandPresentationParticipantDetailsUI
    ),
    advisingBankRef: dcRefs[UserParty.advisingBank] || '',
    availableWithBankRef: dcRefs[UserParty.availableWithBank] ?? '',
    confirmingBankRef: dcRefs[UserParty.confirmingBank] || '',
    issuerRef: dcRefs[UserParty.issuingBank] || ''
  };
};

export const responseToRequiredDocuments = (
  response: DataWrapper<LOCState>
): DemandPresentationDocumentUI[] => {
  const data = locStateProperties(response);
  return [
    ...(data?.documentsRequired.map(doc => {
      if (doc.documentType === DocumentType.INVOICE) {
        return numerizeInvoice(doc);
      }
      return doc;
    }) || []),
    ...(data?.otherDocumentsRequired.map(doc => ({
      ...doc,
      otherDocs: true
    })) || [])
  ];
};
