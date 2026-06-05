import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { locStateParties } from 'src/appv2/utils/api/locState';
import { PresentationDetails as PresentationDetailsField } from '../../core';
import { useIsCreateDP } from '../../hooks';
import {
  DemandPresentationBeneficiaryAction,
  getFormDataSelector,
  getLocEntitySelector,
  setRecipient,
  setUserAction
} from '../../redux';
import ViewAPreview from './Action/ViewAPreview';
import PresentToBank from './Action/PresentToBank';
import SaveDraft from './Action/SaveDraft';
import { useAppDispatch } from 'src/store';
import DeleteWipPresentation from './Action/DeleteWipPresentation';

const CreatePresentationActions = ({
  onPresent
}: {
  onPresent: () => void;
}) => {
  const [dispatch] = useAppDispatch();
  const data = useSelector(getFormDataSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const loc = useSelector(getLocEntitySelector);
  const parties = useMemo(() => locStateParties(loc), [loc]);
  const isBeneficiary =
    currentIdentity?.party && currentIdentity.party === parties?.beneficiary;
  const isCreateDP = useIsCreateDP();
  const handleClick = useCallback(() => {
    dispatch(
      setRecipient(
        data[PresentationDetailsField.presentThrough] ||
          data[PresentationDetailsField.nominatedBank]
      )
    );
    dispatch(
      setUserAction({
        action: DemandPresentationBeneficiaryAction.createPresentation
      })
    );
    onPresent?.();
  }, [data, dispatch, onPresent]);

  if (!isCreateDP) return null;
  if (!(isBeneficiary && maker)) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <ViewAPreview />
      <DeleteWipPresentation />
      <SaveDraft />
      <PresentToBank onClick={handleClick} />
    </Box>
  );
};

export default CreatePresentationActions;
