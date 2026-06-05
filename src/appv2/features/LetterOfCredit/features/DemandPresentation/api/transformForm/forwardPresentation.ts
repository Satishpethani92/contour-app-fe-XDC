import moment from 'moment-timezone';
import {
  DataWrapper,
  DemandPresentationDraftForwardArgs,
  DemandPresentationDocumentReturnArgsKey,
  DemandPresentationState,
  DocumentType,
  Nullable,
  RemittanceInstructions,
  UserParty,
  UserPartyType,
  Values,
  RemittanceBankOption,
  RemittanceAdditionalInformationOption,
  DemandPresentationDraftArgs,
  FlowPresentation
} from 'src/types';
import {
  nomminatedBankCoverLetter,
  confirmingBankCoverLetter,
  presentingBankCoverLetter,
  presentationStateIdentityOfIntendedRecipient,
  presentationStateData,
  presentationRolesByIdentity,
  presentationStateLoc,
  stateParties
} from 'src/appv2/utils/api/presentationState';
import {
  locStateBankDCRef,
  locStateBankAddress,
  locStateParties
} from 'src/appv2/utils/api/locState';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';
import {
  DemandPresentationFormData,
  Others as OthersFields,
  reduceDocumentName,
  replaceDocument
} from '../../core';
import { DemandPresentationDocumentUI } from '../../redux';
import {
  formToDocumentsOutsideTransferUpdate,
  getDocumentOutsideTransferArgsKey
} from './common';
import {
  PresentationDetails as PresentationDetailsFields,
  BankCoverLetter as BankCoverLetterFields,
  Document as DocumentFields,
  replaceBank
} from '../../core';
import { BankCharges } from '../../core';
import {
  draftActionArguments,
  draftActionFlow
} from 'src/appv2/utils/api/draft';

type LocReferences = Pick<DemandPresentationDraftForwardArgs, 'ourAddress'> & {
  locRefNo:
    | DemandPresentationDraftForwardArgs['nomBankLCRef']
    | DemandPresentationDraftForwardArgs['presentingBankLCRef'];
};

const formToRemittanceInstructions = (
  form?: DemandPresentationFormData,
  bank?: Nullable<string>
):
  | Pick<DemandPresentationDraftForwardArgs, 'remittanceInstructions'>
  | undefined => {
  if (!(form && bank)) return undefined;
  const charges = form[replaceBank(BankCoverLetterFields.charges, bank)] as
    | Values<typeof BankCharges>[]
    | undefined;
  const addCharges = charges?.includes(BankCharges.Add);
  const deductCharges = charges?.includes(BankCharges.Deduct);
  const data: Pick<
    DemandPresentationDraftForwardArgs,
    'remittanceInstructions'
  > = {
    remittanceInstructions: {
      additionalAmountClaimed:
        form[replaceBank(BankCoverLetterFields.additionalAmount, bank)],
      additionalInformation: null,
      beneficiaryBank: null,
      chargesAdded: addCharges
        ? {
            amount:
              form[
                replaceBank(BankCoverLetterFields.chargesToBeAddedAmount, bank)
              ],
            code: form[
              replaceBank(BankCoverLetterFields.chargesToBeAddedCode, bank)
            ],
            details:
              form[
                replaceBank(BankCoverLetterFields.chargesToBeAddedDetails, bank)
              ]
          }
        : null,
      chargesDeducted: deductCharges
        ? {
            amount:
              form[
                replaceBank(
                  BankCoverLetterFields.chargesToBeDeductedAmount,
                  bank
                )
              ],
            code: form[
              replaceBank(BankCoverLetterFields.chargesToBeDeductedCode, bank)
            ],
            details:
              form[
                replaceBank(
                  BankCoverLetterFields.chargesToBeDeductedDetails,
                  bank
                )
              ]
          }
        : null,
      informationCode:
        form[replaceBank(BankCoverLetterFields.remittanceCode, bank)],
      principalAmountClaimed: {
        amount: form[replaceBank(BankCoverLetterFields.principalAmount, bank)],
        date: moment(
          form[replaceBank(BankCoverLetterFields.principalAmountDate, bank)]
        ).valueOf()
      },
      accountWithBank: null,
      reimbursingBank: null,
      senderToReceiverInformation: null,
      totalAmountClaimed: {
        amount: form[replaceBank(BankCoverLetterFields.totalAmount, bank)],
        date: moment(
          form[replaceBank(BankCoverLetterFields.totalAmountDate, bank)]
        ).valueOf()
      }
    }
  };
  // VTX-7944 default value is ACCOUNT_WITH_BANK
  const remittanceBank =
    form[replaceBank(BankCoverLetterFields.remittanceBank, bank)] ??
    RemittanceBankOption.ACCOUNT_WITH_BANK;
  const remittanceBankDetails =
    form[replaceBank(BankCoverLetterFields.remittanceDetails, bank)];
  switch (remittanceBank) {
    case RemittanceBankOption.ACCOUNT_WITH_BANK:
      data.remittanceInstructions.accountWithBank = remittanceBankDetails ?? '';
      break;
    case RemittanceBankOption.REIMBURSING_BANK:
      data.remittanceInstructions.reimbursingBank = remittanceBankDetails ?? '';
      break;
    default:
      break;
  }
  // VTX-7944 default value is NARRATIVE
  const remittanceInformation =
    form[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] ??
    RemittanceAdditionalInformationOption.NARRATIVE;
  const additionDetails =
    form[replaceBank(BankCoverLetterFields.additionalDetails, bank)];
  switch (remittanceInformation) {
    case RemittanceAdditionalInformationOption.NARRATIVE:
      data.remittanceInstructions.additionalInformation = additionDetails ?? '';
      break;
    case RemittanceAdditionalInformationOption.SENDER_TO_RECEIVER_INFORMATION:
      data.remittanceInstructions.senderToReceiverInformation =
        additionDetails ?? '';
      break;
    default:
      break;
  }
  return data;
};
const formToDetails = (
  form?: DemandPresentationFormData,
  identity?: string,
  presentationState?: DataWrapper<DemandPresentationState>
):
  | Partial<
      Pick<
        DemandPresentationDraftForwardArgs,
        'ourAddress' | 'nomBankLCRef' | 'presentingBankLCRef'
      >
    >
  | undefined => {
  if (!(form && identity)) return undefined;
  const loc = presentationState && presentationStateLoc(presentationState);
  const availableWithAnyBank = (loc && locStateParties(loc))
    ?.availableWithAnyBank;
  const locRefNoByRole = loc && locStateBankDCRef(loc);
  const locAddressbyRole = loc && locStateBankAddress(loc);
  const isAvailableWithBank =
    (loc && locStateParties(loc))?.availableWithBank === identity;

  const isPresentToBank =
    form[PresentationDetailsFields.nominatedBank] === identity;
  const isPresentThroughBank =
    form[PresentationDetailsFields.presentThrough] === identity;
  const data: Partial<
    Pick<
      DemandPresentationDraftForwardArgs,
      'ourAddress' | 'nomBankLCRef' | 'presentingBankLCRef'
    >
  > = {};
  const bankRoles = presentationRolesByIdentity(presentationState, identity);
  if (
    (isPresentToBank && availableWithAnyBank) ||
    (isPresentToBank && isAvailableWithBank)
  ) {
    const { locRefNo, ourAddress }: LocReferences = [
      UserParty.advisingBank,
      UserParty.availableWithBank,
      UserParty.confirmingBank,
      UserParty.issuingBank
    ].reduce(
      (acc, role) => {
        if (bankRoles[role as keyof typeof bankRoles]) {
          return {
            locRefNo: acc.locRefNo || locRefNoByRole?.[role] || undefined,
            ourAddress: acc.ourAddress || locAddressbyRole?.[role] || undefined
          };
        }
        return acc;
      },
      {
        locRefNo: form[PresentationDetailsFields.nominatedBankRefNo],
        ourAddress: form[PresentationDetailsFields.nominatedBankAddress]
      }
    );
    data.nomBankLCRef = locRefNo;
    data.ourAddress = ourAddress;
  } else if (isPresentThroughBank) {
    const { locRefNo, ourAddress }: LocReferences = [
      UserParty.availableWithBank,
      UserParty.confirmingBank,
      UserParty.issuingBank
    ].reduce(
      (acc, role) => {
        if (bankRoles[role as keyof typeof bankRoles]) {
          return {
            locRefNo: acc.locRefNo || locRefNoByRole?.[role] || undefined,
            ourAddress: acc.ourAddress || locAddressbyRole?.[role] || undefined
          };
        }
        return acc;
      },
      {
        locRefNo: form[PresentationDetailsFields.presentThroughRefNo],
        ourAddress: form[PresentationDetailsFields.presentThroughAddress]
      }
    );
    data.presentingBankLCRef = locRefNo;
    data.ourAddress = ourAddress;
  }
  return data;
};

const formToForwardDocumentsUpdateDraft = (
  form: DemandPresentationFormData,
  documents: DemandPresentationDocumentUI[],
  invoices?: DemandPresentationDocumentUI[]
): Pick<DemandPresentationDraftForwardArgs, 'outsideTransferUpdate'> => ({
  outsideTransferUpdate: formToDocumentsOutsideTransferUpdate(
    form,
    documents,
    invoices
  )
});

export const fieldsToForwardPresentationDraft = (
  form: DemandPresentationFormData,
  documents: DemandPresentationDocumentUI[],
  identity: string,
  bank: Nullable<string>,
  presentationState?: DataWrapper<DemandPresentationState>,
  invoices?: DemandPresentationDocumentUI[]
): DemandPresentationDraftForwardArgs => ({
  remittanceInstructions: {} as RemittanceInstructions,
  presentTo: '',
  comment: '',
  ...formToDetails(form, identity, presentationState),
  ...formToRemittanceInstructions(form, bank),
  ...formToForwardDocumentsUpdateDraft(form, documents, invoices)
});

const draftToForwardCommentForm = (
  draft?: DemandPresentationDraftForwardArgs
): DemandPresentationFormData => {
  const data: DemandPresentationFormData = {};
  if (draft && draft.comment) {
    data[OthersFields.returnReason] = draft.comment;
  }
  return data;
};

const draftToForwardDocumentsForm = (
  draft?: DemandPresentationDraftForwardArgs,
  documents?: DemandPresentationDocumentUI[]
): DemandPresentationFormData => {
  const data: DemandPresentationFormData = {};
  const outsideTransferUpdate = draft?.outsideTransferUpdate;
  if (!outsideTransferUpdate || !documents) return data;
  documents.forEach(doc => {
    const { documentType } = doc;
    const docName = reduceDocumentName(doc);
    const argsKey = getDocumentOutsideTransferArgsKey(doc.documentType);
    if (argsKey) {
      switch (argsKey) {
        case DemandPresentationDocumentReturnArgsKey.INVOICE: {
          outsideTransferUpdate[argsKey]?.forEach((invoice, i) => {
            const invoiceDocName = reduceDocumentName({
              documentType: DocumentType.INVOICE,
              subtype: i.toString(),
              description: ''
            });
            data[replaceDocument(DocumentFields.transferMode, invoiceDocName)] =
              invoice.transferMode;
            data[
              replaceDocument(
                DocumentFields.transferModeReferences,
                invoiceDocName
              )
            ] = invoice.transferReference;
          });
          return;
        }
        default: {
          const docUpdate = outsideTransferUpdate[argsKey];
          if (docUpdate) {
            data[replaceDocument(DocumentFields.transferMode, docName)] =
              docUpdate.transferMode;
            data[
              replaceDocument(DocumentFields.transferModeReferences, docName)
            ] = docUpdate.transferReference;
          }
          return;
        }
      }
    }
    const docUpdate = outsideTransferUpdate?.otherDocs?.[documentType];
    if (docUpdate) {
      data[replaceDocument(DocumentFields.transferMode, docName)] =
        docUpdate.transferMode;
      data[replaceDocument(DocumentFields.transferModeReferences, docName)] =
        docUpdate.transferReference;
    }
  });
  return data;
};

const draftToDetailsForm = (
  draft?: DemandPresentationDraftForwardArgs,
  presentation?: DataWrapper<DemandPresentationState>,
  identity?: string
) => {
  if (!(draft && presentation && identity)) return undefined;
  const data: DemandPresentationFormData = {};
  if (identity === presentationStateIdentityOfIntendedRecipient(presentation)) {
    data[PresentationDetailsFields.nominatedBankAddress] = draft.ourAddress;
    data[PresentationDetailsFields.nominatedBankRefNo] = draft.nomBankLCRef;
  }
  if (identity === dataWrapperData(presentation)?.presentedThrough) {
    data[PresentationDetailsFields.presentThroughAddress] = draft.ourAddress;
    data[PresentationDetailsFields.presentThroughRefNo] =
      draft.presentingBankLCRef;
  }
  return data;
};

const draftToRemittanceInstructionsForm = (
  draft?: DemandPresentationDraftForwardArgs,
  bank?: Nullable<string>
) => {
  if (!(draft && bank)) return undefined;
  const data: DemandPresentationFormData = {};

  data[replaceBank(BankCoverLetterFields.additionalAmount, bank)] =
    draft.remittanceInstructions.additionalAmountClaimed;

  const chargesField = replaceBank(BankCoverLetterFields.charges, bank);
  data[chargesField] = [];
  if (draft.remittanceInstructions.chargesAdded) {
    data[chargesField].push(BankCharges.Add);
    data[replaceBank(BankCoverLetterFields.chargesToBeAddedAmount, bank)] =
      draft.remittanceInstructions.chargesAdded.amount;
    data[replaceBank(BankCoverLetterFields.chargesToBeAddedCode, bank)] =
      draft.remittanceInstructions.chargesAdded.code;
    data[replaceBank(BankCoverLetterFields.chargesToBeAddedDetails, bank)] =
      draft.remittanceInstructions.chargesAdded.details;
    data[chargesField].push(BankCharges.Add);
  }
  if (draft.remittanceInstructions.chargesDeducted) {
    data[chargesField].push(BankCharges.Deduct);
    data[replaceBank(BankCoverLetterFields.chargesToBeDeductedAmount, bank)] =
      draft.remittanceInstructions.chargesDeducted.amount;
    data[replaceBank(BankCoverLetterFields.chargesToBeDeductedCode, bank)] =
      draft.remittanceInstructions.chargesDeducted.code;
    data[replaceBank(BankCoverLetterFields.chargesToBeDeductedDetails, bank)] =
      draft.remittanceInstructions.chargesDeducted.details;
  }

  data[replaceBank(BankCoverLetterFields.principalAmount, bank)] =
    draft.remittanceInstructions.principalAmountClaimed.amount;
  data[replaceBank(BankCoverLetterFields.principalAmountDate, bank)] = moment(
    draft.remittanceInstructions.principalAmountClaimed.date
  ).toISOString();

  // base on V8.0 defaults to ACCOUNT_WITH_BANK if details field is null
  // VTX-7944 v9.0 will put empty string ('') when the details field is empty
  data[replaceBank(BankCoverLetterFields.remittanceBank, bank)] =
    RemittanceBankOption.ACCOUNT_WITH_BANK;
  if (
    draft.remittanceInstructions.accountWithBank ||
    draft.remittanceInstructions.accountWithBank === ''
  ) {
    data[replaceBank(BankCoverLetterFields.remittanceBank, bank)] =
      RemittanceBankOption.ACCOUNT_WITH_BANK;
    data[replaceBank(BankCoverLetterFields.remittanceDetails, bank)] =
      draft.remittanceInstructions.accountWithBank;
  }
  if (
    draft.remittanceInstructions.reimbursingBank ||
    draft.remittanceInstructions.reimbursingBank === ''
  ) {
    data[replaceBank(BankCoverLetterFields.remittanceBank, bank)] =
      RemittanceBankOption.REIMBURSING_BANK;
    data[replaceBank(BankCoverLetterFields.remittanceDetails, bank)] =
      draft.remittanceInstructions.reimbursingBank;
  }

  // V8.0 defaults to NARRATIVE if details are null
  data[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] =
    RemittanceAdditionalInformationOption.NARRATIVE;
  if (
    draft.remittanceInstructions.additionalInformation ||
    draft.remittanceInstructions.additionalInformation === ''
  ) {
    data[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] =
      RemittanceAdditionalInformationOption.NARRATIVE;
    data[replaceBank(BankCoverLetterFields.additionalDetails, bank)] =
      draft.remittanceInstructions.additionalInformation;
  }
  if (
    draft.remittanceInstructions.senderToReceiverInformation ||
    draft.remittanceInstructions.senderToReceiverInformation === ''
  ) {
    data[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] =
      RemittanceAdditionalInformationOption.SENDER_TO_RECEIVER_INFORMATION;
    data[replaceBank(BankCoverLetterFields.additionalDetails, bank)] =
      draft.remittanceInstructions.senderToReceiverInformation;
  }

  data[replaceBank(BankCoverLetterFields.remittanceCode, bank)] =
    draft.remittanceInstructions.informationCode;

  data[replaceBank(BankCoverLetterFields.totalAmount, bank)] =
    draft.remittanceInstructions.totalAmountClaimed.amount;
  data[replaceBank(BankCoverLetterFields.totalAmountDate, bank)] = moment(
    draft.remittanceInstructions.totalAmountClaimed.date
  ).toISOString();

  return data;
};

export const forwardPresentationDraftToFields = (
  draft?: DemandPresentationDraftForwardArgs,
  presentation?: DataWrapper<DemandPresentationState>,
  documents?: DemandPresentationDocumentUI[],
  identity?: string,
  bank?: Nullable<string>
): DemandPresentationFormData => {
  if (!draft) return {};
  return {
    ...draftToForwardCommentForm(draft),
    ...draftToForwardDocumentsForm(draft, documents),
    ...draftToDetailsForm(draft, presentation, identity),
    ...draftToRemittanceInstructionsForm(draft, bank)
  };
};

const detailsToForm = (
  state?: DataWrapper<DemandPresentationState>,
  identity?: string
) => {
  const draftArgs =
    state &&
    (draftActionArguments(state) as DemandPresentationDraftArgs | undefined);
  const draftFlow = state && draftActionFlow(state);
  const isBeneficiaryDraftFlow =
    !!draftFlow &&
    (
      [
        FlowPresentation.BENEFICIARY_SUBMIT,
        FlowPresentation.BENEFICIARY_RESUBMIT
      ] as string[]
    ).includes(draftFlow);
  const data: DemandPresentationFormData = {};
  if (!(state && identity)) return data;
  const stateData = presentationStateData(state);
  const { presentingBank } = state && stateParties(state);
  const presentTo = presentationStateIdentityOfIntendedRecipient(state);
  const presentToWasUpdated =
    !!draftArgs && draftArgs.presentTo !== presentTo && isBeneficiaryDraftFlow;
  if (!presentToWasUpdated) {
    data[PresentationDetailsFields.nominatedBankRefNo] =
      stateData?.nomBankLCRef;
    if (stateData?.nomBankLCRef) {
      data[PresentationDetailsFields.nominatedBankAddress] =
        stateData?.nominatedBankAddress;
    }
  }
  const presentThroughWasUpdated =
    !!draftArgs &&
    draftArgs &&
    draftArgs.presentThrough !== presentingBank &&
    isBeneficiaryDraftFlow;
  if (!presentThroughWasUpdated) {
    if (stateData?.presentedThrough && stateData.presentingBankLCRef) {
      data[PresentationDetailsFields.presentThroughRefNo] =
        stateData.presentingBankLCRef;
    }
    if (stateData?.presentedThrough && stateData.presentedThroughAddress) {
      data[PresentationDetailsFields.presentThroughAddress] =
        stateData.presentedThroughAddress;
    }
  }
  return data;
};

const remittanceInstructionsToForm = (
  coverLetter?: RemittanceInstructions,
  bank?: string
) => {
  const data: DemandPresentationFormData = {};
  if (!bank || !coverLetter) return data;

  data[replaceBank(BankCoverLetterFields.additionalAmount, bank)] =
    coverLetter.additionalAmountClaimed;

  const chargesValue = [];
  if (coverLetter.chargesAdded) {
    chargesValue.push(BankCharges.Add);
    data[replaceBank(BankCoverLetterFields.chargesToBeAddedAmount, bank)] =
      coverLetter.chargesAdded?.amount;
    data[replaceBank(BankCoverLetterFields.chargesToBeAddedCode, bank)] =
      coverLetter.chargesAdded?.code;
    data[replaceBank(BankCoverLetterFields.chargesToBeAddedDetails, bank)] =
      coverLetter.chargesAdded?.details;
  }
  if (coverLetter.chargesDeducted) {
    chargesValue.push(BankCharges.Deduct);
    data[replaceBank(BankCoverLetterFields.chargesToBeDeductedAmount, bank)] =
      coverLetter.chargesDeducted?.amount;
    data[replaceBank(BankCoverLetterFields.chargesToBeDeductedCode, bank)] =
      coverLetter.chargesDeducted?.code;
    data[replaceBank(BankCoverLetterFields.chargesToBeDeductedDetails, bank)] =
      coverLetter.chargesDeducted?.details;
  }
  data[replaceBank(BankCoverLetterFields.charges, bank)] = chargesValue;

  data[replaceBank(BankCoverLetterFields.remittanceCode, bank)] =
    coverLetter.informationCode;

  // base on V8.0 defaults to ACCOUNT_WITH_BANK if details field is null
  // VTX-7944 v9.0 will put empty string ('') when the details field is empty
  data[replaceBank(BankCoverLetterFields.remittanceBank, bank)] =
    RemittanceBankOption.ACCOUNT_WITH_BANK;
  if (coverLetter.accountWithBank || coverLetter.accountWithBank === '') {
    data[replaceBank(BankCoverLetterFields.remittanceBank, bank)] =
      RemittanceBankOption.ACCOUNT_WITH_BANK;
    data[replaceBank(BankCoverLetterFields.remittanceDetails, bank)] =
      coverLetter.accountWithBank;
  }
  if (coverLetter.reimbursingBank || coverLetter.reimbursingBank === '') {
    data[replaceBank(BankCoverLetterFields.remittanceBank, bank)] =
      RemittanceBankOption.REIMBURSING_BANK;
    data[replaceBank(BankCoverLetterFields.remittanceDetails, bank)] =
      coverLetter.reimbursingBank;
  }

  // base on V8.0 defaults to ACCOUNT_WITH_BANK if details field is null
  // VTX-7944 v9.0 will put empty string ('') when the details field is empty
  data[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] =
    RemittanceAdditionalInformationOption.NARRATIVE;
  if (
    coverLetter.additionalInformation ||
    coverLetter.additionalInformation === ''
  ) {
    data[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] =
      RemittanceAdditionalInformationOption.NARRATIVE;
    data[replaceBank(BankCoverLetterFields.additionalDetails, bank)] =
      coverLetter.additionalInformation;
  }
  if (
    coverLetter.senderToReceiverInformation ||
    coverLetter.senderToReceiverInformation === ''
  ) {
    data[replaceBank(BankCoverLetterFields.remittanceInformation, bank)] =
      RemittanceAdditionalInformationOption.SENDER_TO_RECEIVER_INFORMATION;
    data[replaceBank(BankCoverLetterFields.additionalDetails, bank)] =
      coverLetter.senderToReceiverInformation;
  }

  data[replaceBank(BankCoverLetterFields.principalAmount, bank)] =
    coverLetter.principalAmountClaimed.amount;
  data[replaceBank(BankCoverLetterFields.principalAmountDate, bank)] = moment(
    coverLetter.principalAmountClaimed.date
  ).toISOString();
  data[replaceBank(BankCoverLetterFields.totalAmount, bank)] =
    coverLetter.totalAmountClaimed.amount;
  data[replaceBank(BankCoverLetterFields.totalAmountDate, bank)] = moment(
    coverLetter.totalAmountClaimed.date
  ).toISOString();

  return data;
};
export const ledgerToBankCoverLettersForm = (
  state: DataWrapper<DemandPresentationState>,
  identity?: string
): DemandPresentationFormData => {
  const data: DemandPresentationFormData = {
    ...detailsToForm(state, identity)
  };
  const coverLetters: {
    [party in UserPartyType]?: Nullable<RemittanceInstructions>;
  } = {
    [UserParty.nominatedBank]: nomminatedBankCoverLetter(state),
    [UserParty.confirmingBank]: confirmingBankCoverLetter(state),
    [UserParty.presentingBank]: presentingBankCoverLetter(state)
  };
  return (
    Object.entries(coverLetters) as [UserPartyType, RemittanceInstructions][]
  ).reduce<DemandPresentationFormData>((seed, [party, coverLetter]) => {
    if (coverLetter) {
      return {
        ...seed,
        ...remittanceInstructionsToForm(coverLetter, party)
      };
    }
    return seed;
  }, data);
};
