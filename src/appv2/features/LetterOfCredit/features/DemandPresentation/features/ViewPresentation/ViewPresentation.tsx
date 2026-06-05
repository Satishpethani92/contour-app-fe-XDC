import React from 'react';
import { OneLoader } from '@contour/ui-templates';
import { useCallback, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { FormElement } from 'src/appv2/components/Form';
import {
  DemandPresentationBeneficiaryAction,
  getFormDataOriginalSelector,
  getFormDataSelector,
  userActionSelector,
  getDPEntitySelector
} from '../../redux';
import DemandPresentationForm from '../../components/DemandPresentationForm';
import DemandPresentationLayout from '../../components/DemandPresentationLayout';
import {
  BeneficiaryEditDraftActions,
  RejectOrApproveDraftActions,
  ReviewingBankActions,
  IssuingBankActions
} from '../../components/DemandPresentationActions';
import { useInitializeDP } from '../../hooks';
import StateUtils from 'src/appv2/utils/StateUtils';
import { useLowerPartyVersionAlert } from '../../components/DemandPresentationForm/hooks';
import { setModalProps } from 'src/appv2/features/LetterOfCredit/redux';
import { useAppI18nContext } from '../../i18n';
import {
  isCancelledSelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';

const ViewDP = () => {
  const loading = useInitializeDP();
  const formRef = useRef<FormElement>(null);
  const userAction = useSelector(userActionSelector);
  const dp = useSelector(getDPEntitySelector);
  const dpIsTerminated = StateUtils.isStateTerminated(dp);
  const data = useSelector(getFormDataSelector);
  const dataOriginal = useSelector(getFormDataOriginalSelector);
  const { presentTo, presentThrough } = useLowerPartyVersionAlert();
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const dispatch = useDispatch();
  const t = useAppI18nContext();
  const contractVersion = useSelector(versionSelector);
  const isCancelled = useSelector(isCancelledSelector);
  // DP >= 9.0.0 is always actionable, < 9.0.0 will have to check cancellation status
  const dpActionable = isVersionCompatible(
    Feature.DPStatusActiveAfterLcCancelled,
    contractVersion
  )
    ? true
    : !isCancelled;

  const handleRefSubmit = useCallback(() => {
    if (presentTo || presentThrough) {
      const parties = [
        presentTo ? t('party_presentToBank') : undefined,
        presentThrough ? t('party_presentThroughBank') : undefined
      ].filter((e): e is string => !!e);

      dispatch(
        setModalProps({
          parties
        })
      );
      return;
    }
    formRef.current?.submit();
  }, [presentTo, presentThrough, dispatch, t]);

  const isUpdatingDraft = useMemo(
    () =>
      !!userAction &&
      userAction.action ===
        DemandPresentationBeneficiaryAction.editPresentation,
    [userAction]
  );
  return (
    <OneLoader full loading={loading}>
      <DemandPresentationLayout
        actions={
          dpActionable && !bnoIsUnreachable && !dpIsTerminated ? (
            <>
              <BeneficiaryEditDraftActions onPresent={handleRefSubmit} />
              <RejectOrApproveDraftActions />
              <ReviewingBankActions
                onForward={handleRefSubmit}
                onReturn={handleRefSubmit}
              />
              <IssuingBankActions onReturn={handleRefSubmit} />
            </>
          ) : null
        }
        main={
          <DemandPresentationForm
            data={data}
            dataDefault={dataOriginal}
            edit={isUpdatingDraft}
            readOnly={!isUpdatingDraft}
            ref={formRef}
          />
        }
      />
    </OneLoader>
  );
};

export default ViewDP;
