import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { draft, draftActionFlow } from 'src/appv2/utils/api/draft';
import { presentationStateBankCoverLetterByRole } from 'src/appv2/utils/api/presentationState';
import { FlowPresentation, UserPartyType } from 'src/types';
import { getDPEntitySelector, getDPInfoSelector } from '../../../../../redux';

export default (bank: UserPartyType) => {
  const dp = useSelector(getDPEntitySelector);
  const dpDraft = draft(dp);
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  return useMemo(() => {
    const coverLetters = presentationStateBankCoverLetterByRole(dp);
    const draftFlow = draftActionFlow(dp);
    const draftCoverLetterAvailable =
      myRoles[bank] && !!dpDraft && draftFlow === FlowPresentation.BANK_FORWARD;
    const bankCoverLetterAvailable = !!coverLetters[bank];
    return bankCoverLetterAvailable || draftCoverLetterAvailable;
  }, [bank, dp, dpDraft, myRoles]);
};
