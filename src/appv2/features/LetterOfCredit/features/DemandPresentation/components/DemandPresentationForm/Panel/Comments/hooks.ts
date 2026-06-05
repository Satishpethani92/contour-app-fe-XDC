import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import {
  userBusinessActionSelector,
  userCurrentSelector
} from 'src/appv2/modules/user';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import {
  DemandPresentationBankAction,
  DemandPresentationBeneficiaryAction,
  formInternalCommentsSelector,
  formUserCommentSelector,
  getDPEntitySelector,
  getDPInfoSelector,
  removeCommentDraft,
  setCommentDraft,
  userActionSelector
} from '../../../../redux';
import { useIsCreateDP } from '../../../../hooks';

export const useFormCommentPermissions = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const isCreateDP = useIsCreateDP();
  const dp = useSelector(getDPEntitySelector);
  const { hasAction: hasDraftActions } = useDraftActions(dp);
  const userAction = useSelector(userActionSelector);
  const {
    isDraft,
    isCurrentHolder,
    flowState: { returnedToBeneficiary, underReview },
    myRoles
  } = useSelector(getDPInfoSelector);

  if (myRoles.beneficiary) {
    if (isCreateDP) return maker;
    if (isCurrentHolder && returnedToBeneficiary) {
      return (
        hasDraftActions ||
        userAction?.action ===
          DemandPresentationBeneficiaryAction.editPresentation
      );
    }
    return isDraft && hasDraftActions;
  }
  if (isCurrentHolder && underReview) {
    return (
      hasDraftActions ||
      userAction?.action === DemandPresentationBankAction.returnPresentation ||
      userAction?.action === DemandPresentationBankAction.forwardPresentation
    );
  }

  return false;
};

export const useFormCommentActions = () => {
  const [dispatch] = useAppDispatch();
  const currentUser = useSelector(userCurrentSelector);

  return useMemo(
    () => ({
      editComment: (value: string) => {
        currentUser &&
          dispatch(
            setCommentDraft({
              comment: value,
              created: Date.now(),
              userDisplayedName: currentUser?.displayName
            })
          );
      },
      deleteComment: () => {
        dispatch(removeCommentDraft());
      }
    }),
    [currentUser, dispatch]
  );
};

export const useFormComments = () => {
  const comments = useSelector(formInternalCommentsSelector);
  const draft = useSelector(formUserCommentSelector);

  return useMemo(() => {
    const commentDraft = draft ?? {
      comment: '',
      created: 0,
      userDisplayedName: ''
    };
    return {
      comments,
      draft: commentDraft
    };
  }, [comments, draft]);
};
