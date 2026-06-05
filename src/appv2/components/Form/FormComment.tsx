import React, { useMemo } from 'react';
import { Box, Text, Avatar } from '@contour/ui-templates/components';
import { DraftComment } from 'src/types';
import { formatDateTime } from 'src/appv2/utils/moment';
import { objectKeys } from 'src/appv2/utils/object';

export type FormCommentItem = DraftComment;

export type FormCommentChildren = {
  edit?: React.ReactElement;
  remove?: React.ReactElement;
};

type FormCommentProps = {
  item: FormCommentItem;
  children?: FormCommentChildren;
};

const FormComment = ({ item, children }: FormCommentProps) => {
  const { userDisplayedName, comment, created } = item;

  const Actions = useMemo(() => {
    if (children) {
      const keys = objectKeys(children);
      const actions: React.ReactNode[] = [];
      keys.forEach((key, index) => {
        if (index > 0) {
          actions.push(
            <Text key={index + 0.5} weight="bold">
              &middot;
            </Text>
          );
        }
        actions.push(
          <React.Fragment key={index}>{children[key]}</React.Fragment>
        );
      });
      return actions;
    }

    return null;
  }, [children]);

  return (
    <Box direction="row" gap="xsmall">
      <Avatar>{userDisplayedName}</Avatar>
      <Box flex gap="xsmall">
        <Text as="div" weight="bold">
          {userDisplayedName}
          <Text weight="normal" margin={{ left: 'xsmall' }}>
            {formatDateTime(created)}
          </Text>
        </Text>
        <Text as="div" style={{ whiteSpace: 'pre-wrap' }}>
          {comment}
        </Text>
        {Actions && (
          <Box direction="row" gap="xsmall">
            {Actions}
          </Box>
        )}
      </Box>
    </Box>
  );
};

FormComment.defaultProps = {
  children: undefined
};

export default FormComment;
