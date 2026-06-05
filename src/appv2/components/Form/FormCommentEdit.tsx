import React, { useEffect, useRef, useState } from 'react';
import { OneModal } from '@contour/ui-templates';
import {
  Box,
  Button,
  Text,
  Avatar,
  ModalElement
} from '@contour/ui-templates/components';
import { InputRestrictions } from 'src/types';
import { useAppI18nContext } from 'src/appv2/i18n';
import Field from './Field';
import { FormCommentItem } from './FormComment';

type FormCommentEditProps = {
  item: FormCommentItem;
  title: string;
  description?: string;
  onEdit?: (value: string) => void;
  children: React.ReactElement;
};

const FormCommentEdit = ({
  item,
  title,
  description,
  onEdit,
  children
}: FormCommentEditProps) => {
  const t = useAppI18nContext();
  const modalRef = useRef<ModalElement>();
  const { comment, userDisplayedName } = item;
  const [myComment, setMyComment] = useState(comment);

  useEffect(() => {
    setMyComment(comment);
  }, [comment]);

  const hasComment = !!comment;

  return (
    <OneModal
      containerProps={{ width: '560px' }}
      ref={modalRef}
      cancel={{ label: t('common.button.cancel') }}
      onClose={() => {
        setMyComment('');
      }}
    >
      {{
        // We know if comment from props is empty, should start new comment,
        // So use the button provided by reference.
        trigger: hasComment ? (
          <Button>
            <Text weight="bold">{t('Edit')}</Text>
          </Button>
        ) : (
          children
        ),
        header: title,
        body: (
          <>
            {description && (
              <Text margin={{ bottom: 'large' }}>{description}</Text>
            )}
            <Box direction="row" gap="xsmall">
              {userDisplayedName && <Avatar>{userDisplayedName}</Avatar>}
              <Field
                width="100%"
                margin="none"
                contentProps={{
                  overflow: 'auto'
                }}
                input={{
                  // @todo name should be optional to allow component driven field.
                  name: '',
                  type: 'TextArea',
                  value: myComment,
                  onChange: (value: string) => {
                    setMyComment(value);
                  },
                  config: {
                    resize: false,
                    maxLength: InputRestrictions.length1000
                  }
                }}
              />
            </Box>
          </>
        ),
        action: (
          <Button
            primary
            label={t('common.button.post')}
            onClick={() => {
              onEdit?.(myComment);
              modalRef.current?.close?.();
            }}
          />
        )
      }}
    </OneModal>
  );
};

FormCommentEdit.defaultProps = {
  description: ''
};

export default FormCommentEdit;
