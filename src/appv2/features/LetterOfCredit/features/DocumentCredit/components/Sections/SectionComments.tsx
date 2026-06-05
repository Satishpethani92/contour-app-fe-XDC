import React from 'react';
import { useMemo } from 'react';
import { Button } from '@contour/ui-templates/components';
import {
  FormCommentDelete,
  FormCommentEdit,
  FormComments
} from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../i18n';
import { useFormComments, useFormReadOnly, useFormUser } from '../../hooks';
import { Sections } from '../../form';

type SectionCommentsProps = {
  readOnly?: boolean;
};

const SectionComments = ({ readOnly }: SectionCommentsProps) => {
  const t = useAppI18nContext();
  const { commentReadOnly } = useFormReadOnly();
  const { userHasCreateAction, userHasRespondAction } = useFormUser();
  const [comment, setComment, comments] = useFormComments();

  const allowComment = useMemo(
    () => !commentReadOnly && (userHasCreateAction || userHasRespondAction),
    [commentReadOnly, userHasCreateAction, userHasRespondAction]
  );

  return comment && (comments.length || allowComment) ? (
    <FormComments
      title={t('section', { context: Sections.comments })}
      description={t('sectionText', { context: Sections.comments })}
      comments={comments}
      draftComment={comment}
      readOnly={readOnly}
    >
      {{
        edit: allowComment ? (
          <FormCommentEdit
            item={comment}
            title={t('title', { context: 'commentEdit' })}
            description={t('description', { context: 'commentEdit' })}
            onEdit={setComment}
          >
            <Button label={t('button:commentEdit')} />
          </FormCommentEdit>
        ) : undefined,
        remove: allowComment ? (
          <FormCommentDelete
            title={t('title', { context: 'deleteComment' })}
            description={t('description', { context: 'deleteComment' })}
            onDelete={() => {
              setComment(null);
            }}
          />
        ) : undefined
      }}
    </FormComments>
  ) : null;
};

export default SectionComments;
