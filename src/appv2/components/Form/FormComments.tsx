import React from 'react';
import { Box } from '@contour/ui-templates/components';
import FormComment, {
  FormCommentItem,
  FormCommentChildren
} from './FormComment';
import FormPanel, { FormPanelProps } from './FormPanel';

type FormCommentsProps = Pick<
  FormPanelProps,
  'title' | 'description' | 'readOnly'
> & {
  comments?: FormCommentItem[];
  draftComment: FormCommentItem;
  children: FormCommentChildren;
};

const FormComments = ({
  comments,
  draftComment,
  children,
  ...formPanelProps
}: FormCommentsProps) => {
  const hasComment = !!draftComment.comment;

  return (
    <FormPanel
      containerProps={{
        background: 'transparent',
        border: 'top',
        pad: { top: 'large' }
      }}
      {...formPanelProps}
    >
      <Box gap="medium">
        {comments &&
          comments.map(comment =>
            /** @todo temp fix to review again later */
            !comment ? null : (
              <FormComment key={comment.created} item={comment} />
            )
          )}
        {hasComment ? (
          <FormComment key={draftComment.created} item={draftComment}>
            {children}
          </FormComment>
        ) : (
          <Box direction="row">{children.edit}</Box>
        )}
      </Box>
    </FormPanel>
  );
};

FormComments.defaultProps = {
  comments: undefined
};

export default FormComments;
