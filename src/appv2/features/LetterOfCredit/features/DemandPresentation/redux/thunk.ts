import { History } from 'history';
import { RootState, AppThunkAction } from 'src/store';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { MainRoutes } from 'src/appv2/routes';
import {
  handleAsyncWorkflow,
  getLatestDPDocs,
  forwardPresentation,
  returnPresentation,
  savePresentation,
  updateDraft,
  uploadFiles,
  resubmitPresentation,
  acceptPresentation,
  deleteDraft,
  releasePresentation,
  setMaturityDate,
  setMaturityDateAndReleasePresentation,
  getPresentationActivityLog,
  savePresentationAsDraft,
  reAcceptPresentation
} from 'src/appv2/services';
import {
  LetterOfCreditSliceState,
  IDENTIFIER as LocIdentifier,
  stateSelector as locStateSelector,
  locEntityIdSelector,
  presentationByLinearIdSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { fieldUpdated } from 'src/appv2/components/Form/redux';
import { FileAttachmentFile } from 'src/appv2/components/Form/FieldFiles';
import {
  draftActionArgs,
  draftActionArguments,
  draftActionFlow,
  draftId
} from 'src/appv2/utils/api/draft';
import {
  dataWrapperData,
  dataWrapperReference
} from 'src/appv2/utils/api/dataWrapper';
import {
  presentationDocumentsRefId,
  presentationStateLoc,
  presentationStateMembershipsByIdentity,
  presentationStateStatus
} from 'src/appv2/utils/api/presentationState';
import { fileFormData } from 'src/appv2/utils/file';
import {
  Attachment,
  BackendApiException,
  DataWrapper,
  DemandPresentationState,
  DocumentType,
  FEException,
  FlowPresentation,
  PresentationStatus,
  UserParty,
  WorkflowResultPayload
} from 'src/types';
import { IdentitySliceState } from 'src/appv2/modules/identity/common';
import {
  identityMapSelector,
  identityStateSelector
} from 'src/appv2/modules/identity';
import {
  setEntity,
  setDPInfo,
  mergeDPParticipantDetails,
  setDPParticipantDetails,
  setLocEntity,
  setDocuments,
  setFormData,
  initializeComments,
  initializeFormData,
  setNextPartyInChain,
  setPartyChainInfo,
  setFormActivityLogs,
  setBWCInvoices,
  setServiceError,
  didChangeFormData
} from './slice';
import {
  DemandPresentationDocumentUI,
  DemandPresentationRoleInfo,
  DPFormSliceState,
  IDENTIFIER
} from './common';
import {
  formUserCommentSelector,
  getDPEntitySelector,
  getFormDataSelector,
  stateSelector,
  uploadedFilesSelector,
  getDocumentsSelector,
  getDPInfoSelector,
  getPartyChainInfoSelector,
  backwardsCompatInvoicesSelector
} from './selector';
import {
  banksToSupportedBanks,
  responseToFormInfo as dpResponseToFormInfo,
  responseToDPInfo,
  responseToLocEntity,
  responseToPresentThroughOptions,
  responseToPresentToOptions,
  dpIdentityToRoleInfo,
  dpToPresentationChainPartiesInfo
} from '../api/transformDp';
import {
  responseToDPParticipantDetails,
  responseToRequiredDocuments
} from '../api/transformLoc';
import {
  fieldsToReturnPresentationDraft,
  fieldsToPresentationDraft,
  ledgerToDocumentsForm,
  ledgerToFormData,
  locToEmptyFields,
  presentationDraftToFields,
  forwardPresentationDraftToFields,
  returnPresentationDraftToFields,
  locToPresentationDraftAdditionalFields,
  ledgerToBankCoverLettersForm,
  fieldsToForwardPresentationDraft,
  ledgerToReturnPresentationReasonFields,
  setPaymentDueDateDraftToFields,
  ledgerToSetPaymentDueDateFields
} from '../api/transformForm';
import { numerizeInvoice } from '../api/transformDocument';
import { DemandPresentationFormData } from '../core';
import {
  getCommentsFromActivityLogs,
  getFormActivityLogs
} from '../../../api/transform';
import { createAsyncThunk } from '@reduxjs/toolkit';

const getBankFromMyRoles = (roles?: DemandPresentationRoleInfo) => {
  if (roles?.presentingBank) return UserParty.presentingBank;
  if (roles?.nominatedBank) return UserParty.nominatedBank;
  if (roles?.confirmingBank) return UserParty.confirmingBank;
  if (roles?.issuingBank) return UserParty.confirmingBank;
  return null;
};

const requiredInvoiceDocument = (documents: DemandPresentationDocumentUI[]) =>
  documents.find(({ documentType }) => documentType === DocumentType.INVOICE);

const populateBanksOptions = createAsyncThunk(
  `${IDENTIFIER}/populateBankOptions`,
  (_, { dispatch, getState }) => {
    const state = getState() as RootState &
      LetterOfCreditSliceState &
      DPFormSliceState &
      IdentitySliceState;
    const {
      identity: { banks }
    } = state;
    const currentIdentity = currentIdentitySelector(state);
    const identityMap = identityMapSelector(state);
    const { locEntity } = state[IDENTIFIER];
    const supportedBanks = banksToSupportedBanks(banks, currentIdentity);
    dispatch(
      fieldUpdated(
        responseToPresentToOptions(supportedBanks, locEntity, identityMap)
      )
    );
    dispatch(
      fieldUpdated(
        responseToPresentThroughOptions(supportedBanks, locEntity, identityMap)
      )
    );
  }
);

export const initialiseFromLoc = (): AppThunkAction<
  void,
  LetterOfCreditSliceState
> => {
  return async (dispatch, getState) => {
    const { latestLoc } = getState()[LocIdentifier];
    const requiredDocuments = responseToRequiredDocuments(latestLoc);
    dispatch(setLocEntity(latestLoc));
    dispatch(setDocuments(requiredDocuments));
  };
};

const initializeDPFromLatestStateAndOrDraft =
  (
    response: DataWrapper<DemandPresentationState>
  ): AppThunkAction<
    Promise<void | FEException>,
    IdentitySliceState & DPFormSliceState & LetterOfCreditSliceState
  > =>
  async (dispatch, getState) => {
    const currentIdentity = currentIdentitySelector(getState());
    if (!currentIdentity) return FEException.missingCurrentIdentity;
    const dpInfo = responseToDPInfo(response, currentIdentity);
    const dpLoc = responseToLocEntity(response);
    const dpDocuments = (dpLoc && responseToRequiredDocuments(dpLoc)) || [];
    const dpDocRefId = presentationDocumentsRefId(response);

    dispatch(setEntity(response));
    dispatch(setDPInfo(dpInfo));
    dpLoc &&
      dispatch(setDPParticipantDetails(responseToDPParticipantDetails(dpLoc)));
    dpLoc && dispatch(setLocEntity(dpLoc));
    dispatch(mergeDPParticipantDetails(dpResponseToFormInfo(response)));
    dispatch(setPartyChainInfo(dpToPresentationChainPartiesInfo(response)));

    /** @description populate form data */
    let formValue = {
      ...locToEmptyFields(dpLoc),
      ...ledgerToFormData(response),
      ...ledgerToBankCoverLettersForm(response, currentIdentity?.party),
      ...ledgerToReturnPresentationReasonFields(response),
      ...ledgerToSetPaymentDueDateFields(response)
    };

    /** @description fetch complementary DP documents info */
    const docsResponse =
      response.hasDocuments &&
      dpDocRefId &&
      (await getLatestDPDocs(dpDocRefId));
    if (docsResponse) {
      formValue = {
        ...formValue,
        ...ledgerToDocumentsForm(dpDocuments, {
          bol: docsResponse.billOfLading,
          docs: docsResponse.documents,
          invoice: docsResponse.invoice
        })
      };
      // older versions allow mulitple invoices.
      const requiredInvoice = requiredInvoiceDocument(dpDocuments);
      const invoices =
        docsResponse.invoice && dataWrapperData(docsResponse.invoice);

      requiredInvoice &&
        dispatch(
          setBWCInvoices(
            invoices?.props?.map((_, i) =>
              numerizeInvoice(requiredInvoice, i)
            ) || [numerizeInvoice(requiredInvoice)]
          )
        );
    }
    /** @description typically if draft is present we want to override the existing values */
    const draftValues = draftActionArgs(response) as any;
    if (draftValues) {
      const draftFlow = draftActionFlow(response);
      const presentationStatus = presentationStateStatus(response);
      switch (presentationStatus) {
        case PresentationStatus.BankToReview: {
          if (draftFlow === FlowPresentation.BANK_RETURN) {
            formValue = {
              ...formValue,
              ...returnPresentationDraftToFields(draftValues, dpDocuments)
            };
          } else if (draftFlow === FlowPresentation.BANK_FORWARD) {
            formValue = {
              ...formValue,
              ...forwardPresentationDraftToFields(
                draftValues,
                response,
                dpDocuments,
                currentIdentity?.party,
                getBankFromMyRoles(dpInfo.myRoles)
              )
            };
          }
          break;
        }
        case PresentationStatus.IssuingBankSetDueDate:
        case PresentationStatus.IssuingBankAccepted: {
          switch (draftFlow) {
            case FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE:
            case FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
              formValue = {
                ...formValue,
                ...setPaymentDueDateDraftToFields(response)
              };
              break;
            default:
              break;
          }
          break;
        }
        case PresentationStatus.BeneficiaryToResubmit:
        case undefined: {
          formValue = {
            ...formValue,
            ...presentationDraftToFields(draftValues, dpDocuments)
          };
          break;
        }
        default: {
          break;
        }
      }
    }
    dispatch(initializeFormData(formValue));
  };

export const initializeDPWithSavedDraft =
  (): AppThunkAction<
    Promise<void>,
    IdentitySliceState & DPFormSliceState & LetterOfCreditSliceState
  > =>
  async (dispatch, getState) => {
    const { latestLoc, savedPresentationDraft } = locStateSelector(getState());
    if (!savedPresentationDraft) return;
    dispatch(populateBanksOptions());
    const formValue = presentationDraftToFields(
      savedPresentationDraft,
      responseToRequiredDocuments(latestLoc)
    );
    dispatch(initializeFormData(formValue));
    dispatch(didChangeFormData(false));
  };

export const initializeDP = (
  id?: string,
  h?: History<unknown>
): AppThunkAction<
  Promise<void>,
  IdentitySliceState & DPFormSliceState & LetterOfCreditSliceState
> => {
  return async (dispatch, getState) => {
    if (!id) {
      const { latestLoc } = locStateSelector(getState());
      dispatch(initializeFormData(locToEmptyFields(latestLoc)));
      dispatch(
        setDPParticipantDetails(responseToDPParticipantDetails(latestLoc))
      );
      dispatch(populateBanksOptions());
      return;
    }
    try {
      const identityState = identityStateSelector(getState());
      const response = presentationByLinearIdSelector(id)(getState());

      if (!response) {
        throw new Error(FEException.unexpected);
      }

      await dispatch(initializeDPFromLatestStateAndOrDraft(response));

      const activityLog = await getPresentationActivityLog(id);
      dispatch(initializeComments(getCommentsFromActivityLogs(activityLog)));
      dispatch(
        setFormActivityLogs(
          getFormActivityLogs(
            activityLog,
            identityState.currentIdentityAllUsers,
            response
          )
        )
      );
      dispatch(populateBanksOptions());
    } catch {
      h?.replace(MainRoutes.ERROR);
    }
  };
};

export const setRecipient =
  (
    party: string
  ): AppThunkAction<
    void,
    RootState & LetterOfCreditSliceState & DPFormSliceState
  > =>
  (dispatch, getState) => {
    const state = getState();
    const dp = getDPEntitySelector(state);
    dispatch(
      setNextPartyInChain({
        party,
        displayName:
          presentationStateMembershipsByIdentity(dp, party)?.membershipMetadata
            .displayName || '',
        roles: dpIdentityToRoleInfo(dp, party)
      })
    );
  };

export const setReturnRecipient =
  (): AppThunkAction<
    void,
    RootState & LetterOfCreditSliceState & DPFormSliceState
  > =>
  (dispatch, getState) => {
    const state = getState();
    const { returnParty } = getPartyChainInfoSelector(state);
    returnParty && dispatch(setNextPartyInChain(returnParty));
  };

const uploadAttachmentFiles = async (
  fileEntries: [string, FileAttachmentFile[]][]
) => {
  const formUpdates = (await Promise.all(
    fileEntries.map(async ([field, files]) => {
      const uploadErrors: {
        [fileName: string]: string;
      } = {};
      const documentAttachments = await Promise.all(
        files.map(file => {
          if (!(file instanceof File)) return file;
          return uploadFiles(fileFormData(file))
            .then(hash => {
              return { id: hash, name: file.name } as Attachment;
            })
            .catch(error => {
              const { msgId } = error as BackendApiException;
              uploadErrors[file.name] = msgId as string;
              return Promise.resolve(file);
            });
        })
      );
      return {
        [field]: documentAttachments
      };
    })
  )) as DemandPresentationFormData[];
  return formUpdates.reduce((seed, update) => ({ ...seed, ...update }), {});
};

type SubmissionThunk<Ext = object, R = Promise<any>> = (
  callback: {
    onSuccess: () => void;
    onError: (error: any) => void;
  } & Ext
) => AppThunkAction<
  R,
  RootState & LetterOfCreditSliceState & DPFormSliceState & IdentitySliceState
>;

export const submitCreatePresentationDraft: SubmissionThunk =
  callback => async (dispatch, getState) => {
    const state = getState();
    const {
      entity,
      documents,
      formData: baseFormData,
      dpInfo,
      locEntity
    } = stateSelector(state);
    const entries = uploadedFilesSelector(state);
    const {
      flowState: { returnedToBeneficiary }
    } = dpInfo;
    const comment = formUserCommentSelector(state);
    const id = entity && draftId(entity);
    const loc = locEntity ?? presentationStateLoc(entity);
    const currentDraftArgs = draftActionArguments(entity);

    const formDataAttachments = await uploadAttachmentFiles(entries);
    const formData = {
      ...baseFormData,
      ...formDataAttachments
    };
    dispatch(setServiceError(null));
    dispatch(setFormData(formData));
    const args = fieldsToPresentationDraft(loc, documents, formData);
    const argsWithAdditionFields = {
      ...args,
      ...locToPresentationDraftAdditionalFields(loc)
    };
    const task = id
      ? updateDraft(id, {
          args: currentDraftArgs?.appLinId ? argsWithAdditionFields : args,
          draftComment: comment
        })
      : returnedToBeneficiary
      ? resubmitPresentation(entity.ref, {
          data: { args, draftComment: comment }
        })
      : savePresentation({
          data: {
            args: argsWithAdditionFields,
            draftComment: comment
          }
        });
    return task
      .then(handleAsyncWorkflow)
      .then(callback.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        callback.onError(error);
      });
  };

export const returnPresentationThunk: SubmissionThunk = callback => {
  return (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const dp = getDPEntitySelector(state);
    const id = draftId(dp);
    const draftFlow = draftActionFlow(dp);
    const ref = dataWrapperReference(dp);
    const comment = formUserCommentSelector(state);
    const documents = getDocumentsSelector(state);
    const invoices = backwardsCompatInvoicesSelector(state);
    const data = getFormDataSelector(state);
    const args = fieldsToReturnPresentationDraft(data, documents, invoices);

    let task: Promise<WorkflowResultPayload>;
    if (id) {
      task =
        draftFlow === FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION
          ? deleteDraft(id).then(() =>
              returnPresentation(ref, args, comment?.comment)
            )
          : updateDraft(id, { args, draftComment: comment });
    } else {
      task = returnPresentation(ref, args, comment?.comment);
    }
    return task
      .then(handleAsyncWorkflow)
      .then(callback.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        callback.onError(error);
      });
  };
};

export const forwardPresentationThunk: SubmissionThunk = callback => {
  return (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const currentIdentity = currentIdentitySelector(state);
    if (!currentIdentity)
      return Promise.reject(FEException.missingCurrentIdentity);
    const dp = getDPEntitySelector(state);
    const { myRoles } = getDPInfoSelector(state);
    const { nextParty } = getPartyChainInfoSelector(state);
    const id = draftId(dp);
    const ref = dataWrapperReference(dp);
    const comment = formUserCommentSelector(state);
    const documents = getDocumentsSelector(state);
    const invoices = backwardsCompatInvoicesSelector(state);
    const data = getFormDataSelector(state);
    const args = {
      ...fieldsToForwardPresentationDraft(
        data,
        documents,
        currentIdentity.party,
        getBankFromMyRoles(myRoles),
        dp,
        invoices
      ),
      presentTo: nextParty?.party || ''
    };
    const task = id
      ? updateDraft(id, { args, draftComment: comment })
      : forwardPresentation(ref, args, comment?.comment);
    return task
      .then(handleAsyncWorkflow)
      .then(callback.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        callback.onError(error);
      });
  };
};

export const acceptPresentationThunk: SubmissionThunk = callback => {
  return (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const dp = getDPEntitySelector(state);
    const id = draftId(dp);
    const ref = dataWrapperReference(dp);
    const comment = formUserCommentSelector(state);

    const serviceAction = () => {
      return id
        ? reAcceptPresentation(id)
        : acceptPresentation(ref, comment?.comment);
    };

    return serviceAction()
      .then(handleAsyncWorkflow)
      .then(callback.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        callback.onError(error);
      });
  };
};

export const savePresentationAsDraftThunk: SubmissionThunk = callback => {
  return async (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const locId = locEntityIdSelector(state);
    if (!locId) return Promise.reject(FEException.unexpected);
    const {
      entity,
      documents,
      formData: baseFormData,
      locEntity
    } = stateSelector(state);

    const entries = uploadedFilesSelector(state);
    const loc = locEntity ?? presentationStateLoc(entity);

    const formDataAttachments = await uploadAttachmentFiles(entries);
    const formData = {
      ...baseFormData,
      ...formDataAttachments
    };
    dispatch(setFormData(formData));
    const args = fieldsToPresentationDraft(loc, documents, formData);
    const argsWithAdditionFields = {
      ...args,
      ...locToPresentationDraftAdditionalFields(loc)
    };
    return savePresentationAsDraft(locId, { data: argsWithAdditionFields })
      .then(handleAsyncWorkflow)
      .then(callback.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        callback.onError(error);
      });
  };
};

export const setPaymentDueDateThunk: SubmissionThunk<{
  maturityDate: number;
}> = params => {
  return (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const dp = getDPEntitySelector(state);
    const id = draftId(dp);
    const ref = dataWrapperReference(dp);
    const comment = formUserCommentSelector(state);
    const args = { maturityDate: params.maturityDate };
    return (
      id
        ? updateDraft(id, {
            args,
            draftComment: comment
          })
        : setMaturityDate(ref, args, comment?.comment)
    )
      .then(handleAsyncWorkflow)
      .then(params.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        params.onError(error);
      });
  };
};

export const releaseDocumentsThunk: SubmissionThunk = params => {
  return (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const dp = getDPEntitySelector(state);
    const id = draftId(dp);
    const ref = dataWrapperReference(dp);
    const comment = formUserCommentSelector(state);
    const args = { comment: '', outsideTransferUpdate: {} };
    return (
      id
        ? updateDraft(id, {
            args,
            draftComment: comment
          })
        : releasePresentation(ref, args, comment?.comment)
    )
      .then(handleAsyncWorkflow)
      .then(params.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        params.onError(error);
      });
  };
};

export const setDueDateAndReleaseDocumentsThunk: SubmissionThunk<{
  maturityDate: number;
}> = params => {
  return (dispatch, getState) => {
    dispatch(setServiceError(null));
    const state = getState();
    const dp = getDPEntitySelector(state);
    const id = draftId(dp);
    const ref = dataWrapperReference(dp);
    const comment = formUserCommentSelector(state);
    const args = { maturityDate: params.maturityDate };
    return (
      id
        ? updateDraft(id, {
            args,
            draftComment: comment
          })
        : setMaturityDateAndReleasePresentation(
            ref,
            {
              comment: '',
              maturityDate: params.maturityDate,
              outsideTransferUpdate: {}
            },
            comment?.comment
          )
    )
      .then(handleAsyncWorkflow)
      .then(params.onSuccess)
      .catch((error: any) => {
        dispatch(setServiceError(error as BackendApiException));
        params.onError(error);
      });
  };
};
