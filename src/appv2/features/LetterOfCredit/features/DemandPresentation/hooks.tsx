import React from 'react';
import { toast } from '@contour/ui-templates/components';
import { useCallback, useEffect, useMemo } from 'react';
import { TFunction } from 'i18next';
import { useSelector } from 'react-redux';
import {
  generatePath,
  Redirect,
  useHistory,
  useParams,
  useRouteMatch
} from 'react-router-dom';
import { parseToValue } from 'src/appv2/components/Currency/util';
import { useLocId } from 'src/appv2/features/LetterOfCredit/hooks';
import {
  presentationUIByIdSelector,
  savedPresentationDraftSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { routes as locRoutes } from 'src/appv2/features/LetterOfCredit/routes';
import { draftActionFlow } from 'src/appv2/utils/api/draft';
import { locStateProperty } from 'src/appv2/utils/api/locState';
import {
  presentationDraftLoc,
  presentationStateData,
  presentationStateLoc,
  presentationStateParticipantChain,
  presentationStateStatus
} from 'src/appv2/utils/api/presentationState';
import { useAppDispatch } from 'src/store';
import { FlowPresentation, Product, ProductType } from 'src/types';
import useQuery from 'src/appv2/hooks/useQuery';
import { routes } from './routes';
import {
  DemandPresentationBankAction,
  DemandPresentationBeneficiaryAction,
  getDPEntitySelector,
  getDPInfoSelector,
  getDPParticipantDetailsSelector,
  getPartyChainInfoSelector,
  initializeDP,
  uploadedFilesSelector,
  userActionSelector,
  getLocEntitySelector,
  initializeDPWithSavedDraft
} from './redux';

export const usePresentationId = () => {
  const params = useParams<{ dpid?: string }>();
  return params.dpid;
};

export const usePresentationIndex = () => {
  const presentationId = usePresentationId();
  const presentationUI = useSelector(
    presentationUIByIdSelector(presentationId || '')
  );

  return presentationUI?.index;
};

export const useIsCreateDP = () =>
  !!useRouteMatch({ exact: true, path: routes.Create });

export const useRecipientName = () => {
  const dp = useSelector(getDPEntitySelector);
  const { applicant } = useSelector(getDPParticipantDetailsSelector) || {};
  const dpDraftFlow = draftActionFlow(dp);
  const userAction = useSelector(userActionSelector);
  const { currentParty, nextParty, returnParty } = useSelector(
    getPartyChainInfoSelector
  );
  return useMemo(() => {
    if (userAction) {
      switch (userAction?.action) {
        case DemandPresentationBankAction.returnPresentation:
          return returnParty?.displayName || '';
        case DemandPresentationBeneficiaryAction.createPresentation:
        case DemandPresentationBeneficiaryAction.editPresentation:
        case DemandPresentationBankAction.forwardPresentation:
          return nextParty?.displayName || '';
        default:
          break;
      }
    }
    if (dpDraftFlow) {
      switch (dpDraftFlow) {
        case FlowPresentation.BENEFICIARY_SUBMIT:
        case FlowPresentation.BENEFICIARY_RESUBMIT:
        case FlowPresentation.BANK_FORWARD:
          return nextParty?.displayName || '';
        case FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION:
        case FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE:
        case FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
          return applicant;
        case FlowPresentation.BANK_RETURN:
          return returnParty?.displayName || '';
        default:
          break;
      }
    }

    return currentParty?.displayName || '';
  }, [
    applicant,
    currentParty,
    dpDraftFlow,
    nextParty,
    returnParty,
    userAction
  ]);
};

export const useReturnToOverview = (): [() => void, JSX.Element] => {
  const locId = useLocId();
  const h = useHistory();
  const [typeQuery] = useQuery('type');

  const callback = useCallback(() => {
    locId &&
      h.push(
        {
          pathname: generatePath(locRoutes.Dashboard, { id: locId }),
          search: `?type=${typeQuery}`
        },
        {
          refresh: true
        }
      );
  }, [h, locId, typeQuery]);

  const element = useMemo(
    () => (
      <Redirect
        to={{
          pathname: generatePath(locRoutes.Dashboard, { id: locId }),
          search: `?type=${typeQuery}`
        }}
      />
    ),
    [locId, typeQuery]
  );

  return [callback, element];
};

export const useActionPromiseHandler = (context: string, t: TFunction) => {
  const [returnToOverview] = useReturnToOverview();
  return useCallback(
    (promise?: Promise<any>) => {
      if (!promise) return;
      promise
        .then(() => {
          returnToOverview();
          toast.success({
            title: t('toastTitle', { context })
          });
        })
        .catch(() => {
          toast.error({
            title: t('toastTitle', { context: `${context}Failed` })
          });
        });
    },
    [context, returnToOverview, t]
  );
};

export const useInitializeDP = () => {
  const h = useHistory();
  const [dispatch, pending] = useAppDispatch({ start: true });
  const pid = usePresentationId();
  const savedPresentationDraft = useSelector(savedPresentationDraftSelector);

  useEffect(() => {
    if (savedPresentationDraft && !pid) {
      dispatch(initializeDPWithSavedDraft());
    } else dispatch(initializeDP(pid, h));
  }, [dispatch, h, pid, savedPresentationDraft]);

  return pending;
};

export const usePresentationAttachmentSize = () => {
  const uploadedFiles = useSelector(uploadedFilesSelector);
  return useMemo(
    () =>
      uploadedFiles.reduce(
        (seed, [, files]) =>
          seed + files.reduce((size, file) => size + file.size, 0),
        0
      ),
    [uploadedFiles]
  );
};

export const useDPContractVersion = () => {
  const dp = useSelector(getDPEntitySelector);
  return presentationStateData(dp)?.contractVersion;
};

export const useWipPresentationAppLinId = () => {
  const wipPresentation = useSelector(savedPresentationDraftSelector);
  return wipPresentation?.appLinId;
};

export const useImportOrExportActionDisambiguation = (): Exclude<
  ProductType,
  typeof Product.BOLERO | typeof Product.ESSDOCS | typeof Product.GUARANTEE
> => {
  const { issuerIdentity, availableWithBankIdentity } = useSelector(
    getDPParticipantDetailsSelector
  );
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const { currentParty } = useSelector(getPartyChainInfoSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const presentationChain = presentationStateParticipantChain(dp);

  return useMemo(() => {
    if (currentParty?.party && currentParty.party === issuerIdentity) {
      if (!myRoles.nominatedBank) {
        return Product.DC_IMPORT;
      }
      if (
        currentParty.party === availableWithBankIdentity &&
        presentationChain?.length
      ) {
        const [currentHolder, ...chain] = [...presentationChain].reverse();
        if (chain.findIndex(party => party === currentHolder) >= 0) {
          return Product.DC_IMPORT;
        }
      }
    }
    return Product.DC_EXPORT;
  }, [
    availableWithBankIdentity,
    currentParty,
    issuerIdentity,
    myRoles,
    presentationChain
  ]);
};

export const useDPLOC = () => {
  const dp = useSelector(getDPEntitySelector);
  const locEntity = useSelector(getLocEntitySelector);
  return useMemo(() => {
    const presentationLOC = presentationStateLoc(dp);
    const presentationDraftLOC = presentationDraftLoc(dp as any);
    return presentationDraftLOC || presentationLOC || locEntity;
  }, [dp, locEntity]);
};

export const useLOCCurrency = () => {
  const loc = useDPLOC();
  return useMemo(() => {
    const locAmount = loc ? locStateProperty(loc, 'amount') : null;
    const [, currencyCode] = parseToValue(locAmount);
    return currencyCode;
  }, [loc]);
};

export const useLOCGoods = () => {
  const loc = useDPLOC();
  return useMemo(() => (loc ? locStateProperty(loc, 'goods') : null), [loc]);
};

export const useDPStatus = () => {
  const dp = useSelector(getDPEntitySelector);
  return presentationStateStatus(dp);
};
