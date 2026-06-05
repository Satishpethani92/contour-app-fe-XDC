import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { userCurrentSelector } from 'src/appv2/modules/user';
import { useAppDispatch } from 'src/store';
import {
  DocumentCreditFormComment,
  draftCommentSelector,
  formCommentsCancelSelector,
  formCommentsSelector,
  setFormDraftComment
} from '../redux';
import useFormUser from './useFormUser';

type UseFormComments = [
  DocumentCreditFormComment['draft'],
  (comment: string | null) => void,
  DocumentCreditFormComment['draftComments']
];

export default (): UseFormComments => {
  const [dispatch] = useAppDispatch();
  const user = useSelector(userCurrentSelector);
  const draftComment = useSelector(draftCommentSelector);
  const formComments = useSelector(formCommentsSelector);
  const formCommentsCancel = useSelector(formCommentsCancelSelector);
  const { userFormParty } = useFormUser();

  const myDraftComment = useMemo(
    () =>
      draftComment ??
      (user && {
        userDisplayedName: user.displayName,
        comment: '',
        created: Date.now()
      }),
    [draftComment, user]
  );

  const comments = useMemo(
    () =>
      userFormParty.issuingBank
        ? formCommentsCancel.length
          ? formCommentsCancel
          : formComments
        : formComments,
    [formComments, formCommentsCancel, userFormParty.issuingBank]
  );

  const setFormComment = useCallback(
    (comment: string | null) => {
      user &&
        dispatch(
          setFormDraftComment(
            comment
              ? {
                  userDisplayedName: user.displayName,
                  comment,
                  created: Date.now()
                }
              : null
          )
        );
    },
    [dispatch, user]
  );

  return [myDraftComment, setFormComment, comments];
};
