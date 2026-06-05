import {
  DataWrapper,
  DcFlowType,
  FlowApplicationDraft,
  LOCApplicationState,
  Membership,
  Template,
  UserParty
} from 'src/types';
import {
  locAppOriginalProps,
  locAppIssueDate,
  locAppWaiver,
  locAppType
} from 'src/appv2/utils/api/locApplicationState';
import { draftAction } from 'src/appv2/utils/api/draft';
import { initialiseToForm, stateToForm } from '../../../api/transformToForm';
import { DocumentCreditFlow, DocumentCreditForm } from '../../../redux';
import { Banks, NotOnContour } from '../../../form';

export const createFlowDataState = (): DocumentCreditFlow => ({
  flow: FlowApplicationDraft.CREATE_APPLICATION,
  flowPrev: undefined,
  flowDraft: undefined,
  flowCancel: undefined,
  flowCancelDraft: undefined,
  hasDraft: false,
  coDraft: false,
  pending: undefined,
  returned: false,
  returnReason: undefined,
  respondParty: undefined,
  createParty: undefined,
  createParties: [UserParty.applicant],
  partyReturned: false,
  partyReturnReason: undefined,
  confirmation: false
});

export const locAppToState = (
  current: Membership,
  locApp: DataWrapper<LOCApplicationState>
) => {
  const initialisedData = initialiseToForm(current);
  delete initialisedData[Banks.nominatedBankCriteria];

  return {
    formdata: {
      ...stateToForm(locAppOriginalProps(locApp), draftAction(locApp), {
        issueDate: locAppIssueDate(locApp),
        waiver: locAppWaiver(locApp)
      }),
      ...initialisedData
    },
    flowdata: createFlowDataState(),
    formType: locAppType(locApp)
  };
};

export const templateToState = (
  current: Membership,
  template?: Template<DocumentCreditForm>
) => {
  const externalPartiesInTemplate = [
    UserParty.beneficiary,
    UserParty.advisingBank,
    UserParty.confirmingBank,
    UserParty.availableWithBank
  ]
    .map(party => `${party}.x500`)
    .some(party => template?.data[party] === NotOnContour);
  return {
    formdata: initialiseToForm(current, template?.data),
    flowdata: createFlowDataState(),
    templatedata: template,
    formType: externalPartiesInTemplate ? DcFlowType.APPLY : DcFlowType.E2E
  };
};
