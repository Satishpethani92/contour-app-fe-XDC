import React from 'react';
import { Button } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  FormComments,
  FormCommentEdit,
  FormCommentDelete
} from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../../../i18n';
import { getDPInfoSelector } from '../../../../redux';
import {
  useFormCommentActions,
  useFormCommentPermissions,
  useFormComments
} from './hooks';

const Comments = () => {
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const canComment = useFormCommentPermissions();
  const { deleteComment, editComment } = useFormCommentActions();
  const { comments, draft } = useFormComments();
  const t = useAppI18nContext();

  const commentActions = useMemo(
    () =>
      canComment
        ? {
            edit: (
              <FormCommentEdit
                item={draft}
                title={t('title', { context: 'createComment' })}
                description={t('subTitle', { context: 'comments' })}
                onEdit={editComment}
              >
                <Button label={t('title', { context: 'createComment' })} />
              </FormCommentEdit>
            ),
            remove: (
              <FormCommentDelete
                title={t('title', { context: 'deleteComment' })}
                description={t('subTitle', { context: 'deleteComment' })}
                onDelete={deleteComment}
              />
            )
          }
        : {},
    [canComment, deleteComment, draft, editComment, t]
  );

  if (myRoles.applicant) return null;
  return (
    <FormComments
      title={t('title', { context: 'comments' })}
      description={t('subTitle', { context: 'comments' })}
      comments={comments}
      draftComment={draft}
      readOnly={!canComment}
    >
      {commentActions}
    </FormComments>
  );
};

export default Comments;
