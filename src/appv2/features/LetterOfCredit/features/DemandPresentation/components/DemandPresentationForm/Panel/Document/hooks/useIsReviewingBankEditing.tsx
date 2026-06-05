import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { Document as Doc } from 'src/types';
import {
  DemandPresentationBankAction,
  getDPInfoSelector,
  userActionSelector
} from '../../../../../redux';
import useIsTransferredOutsideContour from './useIsTransferredOutsideContour';

const useIsReviewingBankEditing = (document: Doc) => {
  const isTransferredOutsideContour = useIsTransferredOutsideContour(document);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const {
    flowState: { underReview },
    myRoles,
    isCurrentHolder
  } = useSelector(getDPInfoSelector);
  const userAction = useSelector(userActionSelector);
  const isReturningOrForwarding =
    userAction?.action === DemandPresentationBankAction.forwardPresentation ||
    userAction?.action === DemandPresentationBankAction.returnPresentation;

  if (!maker) return false;
  return (
    underReview &&
    isCurrentHolder &&
    !(myRoles.beneficiary || myRoles.applicant) &&
    isTransferredOutsideContour &&
    isReturningOrForwarding
  );
};

export default useIsReviewingBankEditing;
