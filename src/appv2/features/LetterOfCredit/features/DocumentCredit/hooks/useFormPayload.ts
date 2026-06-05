import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { getSystemTimeZone } from 'src/appv2/utils/moment';
import {
  BeneficiaryLCResponse,
  BeneficiaryLCResponseType,
  DcFlowType,
  FlowAmendment,
  FlowApplicationDraft,
  LocAmendmentStateMarkAsIssued,
  LOCApplicationStatePost,
  LOCApplicationStatePostExtraArgs,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  formToAdviserDetails,
  formToConfirmerDetails,
  formToIssuerDetails,
  formToMarkAsIssuedAmendmentDetails,
  formToMarkAsIssuedDetails,
  formToNominaterDetails,
  formToPayloadArgs
} from '../api/transformToPayload';
import { ReasonReturn } from '../form';
import {
  DocumentCreditForm,
  flowDataSelector,
  formdataSelector,
  formTypeSelector
} from '../redux';
import useFormComments from './useFormComments';

const flowBeneficiaryResponse: Record<string, BeneficiaryLCResponseType> = {
  [FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY]:
    BeneficiaryLCResponse.EDIT,
  [FlowApplicationDraft.UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY]:
    BeneficiaryLCResponse.ENDORSE,
  [FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY]:
    BeneficiaryLCResponse.REJECT
};

const flowIssuer: string[] = [
  FlowApplicationDraft.BANK_REJECT_ISSUING_BANK,
  FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT,
  FlowApplicationDraft.ISSUING_BANK_ISSUE,
  FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT,
  FlowApplicationDraft.ISSUING_BANK_MARK_AS_ISSUED
];

const flowAdviser: string[] = [
  FlowApplicationDraft.BANK_REJECT_CONFIRMING_BANK,
  FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION,
  FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION,
  FlowApplicationDraft.BANK_REJECT_AVAILABLE_WITH_BANK,
  FlowApplicationDraft.AVAILABLE_WITH_BANK_ADVISE,
  FlowApplicationDraft.BANK_REJECT_ADVISING_BANK,
  FlowApplicationDraft.ADVISING_BANK_ADVISE
];

const flowWithConfirmation: string[] = [
  FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION,
  FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK,
  FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK
];

const flowAmendmentReturn: string[] = [
  FlowAmendment.APPLICANT_REJECT_AMENDMENT_REJECT,
  FlowAmendment.BENEFICIARY_NEGOTIATION_REJECT,
  FlowAmendment.ISSUER_ENDORSEMENT_RETURN
];

const flowAmendmentIssuer: string[] = [
  FlowAmendment.BANK_ADVISE_ISSUING_BANK,
  FlowAmendment.MARK_AMENDMENT_ISSUED
];

const flowAmendmentAdviser: string[] = [
  FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK,
  FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK,
  FlowAmendment.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK,
  FlowAmendment.BANK_ADVISE_NEW_ADVISING_BANK
];

type UseFormPayloadReturned = {
  commentPayload: () => {
    draftComment?: string;
  };
  basicPayload: () => {
    formdata: DocumentCreditForm;
    draftComment?: string;
  };
  rejectPayload: () => {
    party: UserPartyType;
    draftComment?: string;
  };
  confirmPayload: (reject: boolean) => {
    draftComment?: string;
    reject: boolean;
  };
  createPayload: (bypass: boolean) => {
    formdata: DocumentCreditForm;
    draftComment?: string;
    bypass: boolean;
  };
  updatePayload: (bypass: boolean) => {
    formdata: DocumentCreditForm;
    draftComment?: string;
    bypass: boolean;
  } & Pick<LOCApplicationStatePostExtraArgs, 'requester'>;
  returnPayload: () => {
    formdata: DocumentCreditForm;
    draftComment?: string;
  } & Pick<LOCApplicationStatePostExtraArgs, 'comment'>;
  cancelPayload: () => {
    draftComment?: string;
  } & Pick<LOCApplicationStatePostExtraArgs, 'comment'>;
  issuePayload: () => {
    formdata: DocumentCreditForm;
    draftComment?: string;
  } & Pick<
    LOCApplicationStatePostExtraArgs,
    'lcReference' | 'clause' | 'instructionsToPayingBank' | 'timezoneId'
  >;
  markAsIssuePayload: () => {
    formdata: DocumentCreditForm;
    draftComment?: string;
  } & Pick<
    LOCApplicationStatePostExtraArgs,
    'lcReference' | 'clause' | 'timezoneId' | 'issueTimestamp'
  >;
  issueAmendmentPayload: () => {
    draftComment?: string;
  } & Pick<
    LOCApplicationStatePostExtraArgs,
    'instructionsToPayingBank' | 'timezoneId'
  >;
  markAsIssuedAmendmentPayload: () => {
    draftComment?: string;
  } & LocAmendmentStateMarkAsIssued['args'];
  advisePayload: () => {
    party: UserPartyType;
    draftComment?: string;
  } & Pick<
    LOCApplicationStatePostExtraArgs,
    'lcReference' | 'withConfirmation'
  >;
  adviseAmendmentPayload: () => {
    draftComment?: string;
  } & Pick<
    LOCApplicationStatePostExtraArgs,
    'lcReference' | 'withConfirmation'
  >;
  updateDraftPayload: () => [
    LOCApplicationStatePost['args'],
    string | undefined
  ];
};

export default (): UseFormPayloadReturned => {
  const { flow, respondParty } = useSelector(flowDataSelector) || {};
  const formValue = useSelector(formdataSelector);
  const formType = useSelector(formTypeSelector);
  const [formComment] = useFormComments();

  const commentPayload = useCallback<UseFormPayloadReturned['commentPayload']>(
    () => ({
      draftComment: formComment?.comment
    }),
    [formComment?.comment]
  );

  const basicPayload = useCallback<UseFormPayloadReturned['basicPayload']>(
    () => ({
      formdata: formValue,
      ...commentPayload()
    }),
    [formValue, commentPayload]
  );

  const confirmPayload = useCallback<UseFormPayloadReturned['confirmPayload']>(
    reject => ({
      ...commentPayload(),
      reject
    }),
    [commentPayload]
  );

  const createPayload = useCallback<UseFormPayloadReturned['createPayload']>(
    bypass => ({
      ...basicPayload(),
      bypass
    }),
    [basicPayload]
  );

  const updatePayload = useCallback<UseFormPayloadReturned['updatePayload']>(
    bypass => ({
      ...createPayload(bypass),
      requester: respondParty?.toUpperCase()
    }),
    [createPayload, respondParty]
  );

  const returnPayload = useCallback<UseFormPayloadReturned['returnPayload']>(
    () => ({
      ...basicPayload(),
      comment: formValue[ReasonReturn.returnReason] ?? undefined
    }),
    [formValue, basicPayload]
  );

  const cancelPayload = useCallback<
    UseFormPayloadReturned['cancelPayload']
  >(() => {
    const { formdata, ...payload } = returnPayload();
    return payload;
  }, [returnPayload]);

  const issuePayload = useCallback<
    UseFormPayloadReturned['issuePayload']
  >(() => {
    const issuerDetails = formToIssuerDetails(formValue, false);
    return {
      ...returnPayload(),
      lcReference: issuerDetails.issuedLCRef ?? undefined,
      instructionsToPayingBank:
        issuerDetails.instructionsToPayingBank ?? undefined,
      clause: issuerDetails.issuerClause ?? undefined,
      timezoneId: getSystemTimeZone()
    };
  }, [formValue, returnPayload]);

  const markAsIssuePayload = useCallback<
    UseFormPayloadReturned['issuePayload']
  >(() => {
    const markAsIssuedDetails = formToMarkAsIssuedDetails(formValue, false);
    return {
      ...returnPayload(),
      lcReference: markAsIssuedDetails.issuedLCRef ?? undefined,
      clause: markAsIssuedDetails.issuerClause ?? undefined,
      timezoneId: markAsIssuedDetails.timezoneId,
      issueTimestamp: markAsIssuedDetails.issueTimestamp
    };
  }, [formValue, returnPayload]);

  const issueAmendmentPayload = useCallback<
    UseFormPayloadReturned['issueAmendmentPayload']
  >(() => {
    const issuerDetails = formToIssuerDetails(formValue, false, false);
    return {
      ...commentPayload(),
      instructionsToPayingBank: issuerDetails.instructionsToPayingBank ?? '',
      numberOfAmendment: issuerDetails.numberOfAmendment,
      clause: issuerDetails.issuerClause,
      timezoneId: getSystemTimeZone()
    };
  }, [commentPayload, formValue]);

  const markAsIssuedAmendmentPayload = useCallback<
    UseFormPayloadReturned['markAsIssuedAmendmentPayload']
  >(() => {
    return formToMarkAsIssuedAmendmentDetails(formValue);
  }, [formValue]);

  const rejectPayload = useCallback<UseFormPayloadReturned['rejectPayload']>(
    () => ({
      ...commentPayload(),
      party: respondParty!
    }),
    [commentPayload, respondParty]
  );

  const advisePayload = useCallback<
    UseFormPayloadReturned['advisePayload']
  >(() => {
    const { party, ...payload } = rejectPayload();
    const reference =
      party === UserParty.confirmingBank
        ? formToConfirmerDetails(formValue).confirmedLCRef
        : party === UserParty.availableWithBank
        ? formToNominaterDetails(formValue).availableWithLCRef
        : party === UserParty.advisingBank
        ? formToAdviserDetails(formValue).advisedLCRef
        : undefined;
    return {
      ...payload,
      party,
      withConfirmation: flow ? flowWithConfirmation.includes(flow) : undefined,
      lcReference: reference ?? undefined
    };
  }, [flow, formValue, rejectPayload]);

  const adviseAmendmentPayload = useCallback<
    UseFormPayloadReturned['adviseAmendmentPayload']
  >(() => {
    const { party, ...payload } = advisePayload();
    return payload;
  }, [advisePayload]);

  const updateDraftPayload = useCallback<
    UseFormPayloadReturned['updateDraftPayload']
  >(() => {
    let extraArgs: LOCApplicationStatePostExtraArgs | undefined = undefined;
    let isWaiverProp = false;
    let payloadFormValue: DocumentCreditForm | undefined = formValue;
    let extraConfig:
      | {
          fallback?: boolean;
          empty?: boolean;
          isFormApplyTransaction?: boolean;
        }
      | undefined = undefined;

    if (flow && flowBeneficiaryResponse[flow]) {
      extraArgs = {
        beneficiaryResponse: flowBeneficiaryResponse[flow],
        comment: formValue[ReasonReturn.returnReason],
        requester: respondParty?.toUpperCase()
      };
      extraConfig = { fallback: false, empty: false };
    } else if (flow && flowIssuer.includes(flow)) {
      const { formdata, draftComment, ...args } =
        formType === DcFlowType.APPLY ? markAsIssuePayload() : issuePayload();
      isWaiverProp = true;
      extraArgs = args;
    } else if (flow && flowAdviser.includes(flow)) {
      const { draftComment, ...args } = advisePayload();
      extraArgs = args;
    } else if (flow && flowAmendmentReturn.includes(flow)) {
      payloadFormValue = undefined;
      extraArgs = {
        comment: formValue[ReasonReturn.returnReason]
      };
    } else if (flow && flowAmendmentIssuer.includes(flow)) {
      const { draftComment, ...args } =
        formType === DcFlowType.APPLY
          ? markAsIssuedAmendmentPayload()
          : issueAmendmentPayload();
      payloadFormValue = undefined;
      extraArgs = args;
    } else if (flow && flowAmendmentAdviser.includes(flow)) {
      const { draftComment, ...args } = adviseAmendmentPayload();
      payloadFormValue = undefined;
      extraArgs = args;
    }
    return [
      formToPayloadArgs(payloadFormValue, extraArgs, isWaiverProp, {
        ...extraConfig,
        isFormApplyTransaction: formType === DcFlowType.APPLY
      }),
      formComment?.comment
    ];
  }, [
    adviseAmendmentPayload,
    advisePayload,
    flow,
    formComment?.comment,
    formType,
    formValue,
    issueAmendmentPayload,
    issuePayload,
    markAsIssuePayload,
    markAsIssuedAmendmentPayload,
    respondParty
  ]);

  return useMemo(
    () => ({
      commentPayload,
      rejectPayload,
      basicPayload,
      confirmPayload,
      createPayload,
      updatePayload,
      returnPayload,
      cancelPayload,
      issuePayload,
      advisePayload,
      updateDraftPayload,
      issueAmendmentPayload,
      adviseAmendmentPayload,
      markAsIssuePayload,
      markAsIssuedAmendmentPayload
    }),
    [
      commentPayload,
      rejectPayload,
      basicPayload,
      confirmPayload,
      createPayload,
      updatePayload,
      returnPayload,
      cancelPayload,
      issuePayload,
      advisePayload,
      updateDraftPayload,
      issueAmendmentPayload,
      adviseAmendmentPayload,
      markAsIssuePayload,
      markAsIssuedAmendmentPayload
    ]
  );
};
