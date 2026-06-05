import React from 'react';
import { useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { OneLoader } from '@contour/ui-templates';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { FormElement } from 'src/appv2/components/Form';
import { useLocActionable } from 'src/appv2/features/LetterOfCredit/hooks';
import { useInitializeDP, useReturnToOverview } from '../../hooks';
import { getFormDataSelector } from '../../redux';
import DemandPresentationForm from '../../components/DemandPresentationForm';
import DemandPresentationLayout from '../../components/DemandPresentationLayout';
import { BeneficiaryActions } from '../../components/DemandPresentationActions';
import { useLowerPartyVersionAlert } from '../../components/DemandPresentationForm/hooks';
import { setModalProps } from 'src/appv2/features/LetterOfCredit/redux';
import { useAppI18nContext } from '../../i18n';

const CreatePresentation = () => {
  const loading = useInitializeDP();
  const formRef = useRef<FormElement>(null);
  const { presentable } = useLocActionable();
  const [, returnElement] = useReturnToOverview();
  const data = useSelector(getFormDataSelector);
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const { presentTo, presentThrough } = useLowerPartyVersionAlert();
  const dispatch = useDispatch();
  const t = useAppI18nContext();

  const handlePresent = useCallback(() => {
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
  }, [dispatch, t, presentTo, presentThrough]);

  if (!presentable) return returnElement;

  return (
    <OneLoader full loading={loading}>
      <DemandPresentationLayout
        actions={
          !bnoIsUnreachable ? (
            <BeneficiaryActions onPresent={handlePresent} />
          ) : null
        }
        main={<DemandPresentationForm ref={formRef} data={data} />}
      />
    </OneLoader>
  );
};

export default CreatePresentation;
