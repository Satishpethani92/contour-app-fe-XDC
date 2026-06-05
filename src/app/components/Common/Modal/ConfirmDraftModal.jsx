import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { DRAFT_ACTION } from '../../../constant/Draft';
import Label from '../../Form/common/Label';
import TextArea from '../../Form/common/TextArea';

import {
  AlertIcon,
  Button,
  ButtonWrapper,
  CancelButton,
  Header,
  HeaderItem,
  ModalContainer
} from './Elements';

/**
 * Modal to confirm draft action (CREATE, VERIFY, APPROVE, DELETE)
 * It is not built for async onConfirm.
 */
const ConfirmDraftModal = ({ draftAction, onConfirm, onCancel }) => {
  const { t } = useTranslation();
  const [draftComment, setDraftComment] = useState();

  return (
    <ModalContainer>
      <Header>
        <HeaderItem>
          <AlertIcon />
        </HeaderItem>
        <HeaderItem>
          {t('components.Common.Modal.ConfirmDraftModal.header', {
            action: t(draftActionToI18nKeyMap[draftAction])
          })}
        </HeaderItem>
      </Header>
      <Content>
        {t('components.Common.Modal.ConfirmDraftModal.description', {
          action: t(draftActionToI18nKeyMap[draftAction]).toLowerCase()
        })}
      </Content>
      {draftAction !== DRAFT_ACTION.DELETE && (
        <>
          <Label>
            {t('common.label.suffix', {
              value: t('common.label.internalComments'),
              suffix: t('common.label.optional')
            })}
          </Label>
          <TextArea
            id={'draftComment'}
            value={draftComment}
            onChange={setDraftComment}
            minRows={1}
            maxRows={5}
            maxLength={500}
          />
        </>
      )}
      <ButtonWrapper>
        <Button
          data-testid={t('common.button.confirm')}
          onClick={() => onConfirm(draftComment)}
          className="vt-btn is-primary"
        >
          {t('common.button.confirm')}
        </Button>
        <CancelButton
          data-testid={t('common.button.cancel')}
          onClick={onCancel}
          isCancelButton
        >
          {t('common.button.cancel')}
        </CancelButton>
      </ButtonWrapper>
    </ModalContainer>
  );
};

const draftActionToI18nKeyMap = {
  [DRAFT_ACTION.VERIFY]: 'common.label.verify',
  [DRAFT_ACTION.APPROVE]: 'common.label.approve',
  [DRAFT_ACTION.REJECT]: 'common.label.decline',
  [DRAFT_ACTION.DELETE]: 'common.label.discard'
};

const Content = styled.p`
  font-size: 12px;
  line-height: 1.67;
  margin-bottom: 8px;
`;

export default ConfirmDraftModal;
