import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { httpService, userService, draftService } from 'Services';
import { handleAsyncWorkflow } from 'src/appv2/services/draft';

import modalService from '../../services/modal.service';
import DraftUtils from '../../../appv2/utils/DraftUtils';
import {
  AlertIcon,
  Button,
  ButtonWrapper,
  CancelButton,
  FieldTitle,
  Header,
  HeaderItem,
  ModalContainer,
  ErrorMessageWrapper,
  ErrorMessageItem
} from '../Common/Modal/Elements';
import DraftComment from '../Form/nonStandardized/DraftComment';

const LCCancellationModal = ({ closeModal, onConfirmClick }) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleConfirmClick = async () => {
    try {
      setIsLoading(true);
      await onConfirmClick();
      closeModal();
    } catch (err) {
      setErrorMessage(err.message);
      setIsLoading(false);
    }
  };

  return (
    <ModalContainer>
      <Header>
        <HeaderItem>
          <AlertIcon />
        </HeaderItem>
        <HeaderItem>
          {t('components.LcForm.LCCancellationAction.modal.header')}
        </HeaderItem>
      </Header>
      <FieldTitle>
        {t('components.LcForm.LCCancellationAction.modal.description')}
      </FieldTitle>
      {errorMessage && (
        <ErrorMessageWrapper>
          <ErrorMessageItem>
            <AlertIcon size={14} color={'#ff565d'} />
          </ErrorMessageItem>
          <ErrorMessageItem>{errorMessage}</ErrorMessageItem>
        </ErrorMessageWrapper>
      )}
      <ButtonWrapper>
        <Button
          onClick={handleConfirmClick}
          className="vt-btn is-primary"
          data-testid="confirm"
          disabled={isLoading || errorMessage}
        >
          {t('common.button.confirm')}
        </Button>
        <CancelButton
          onClick={closeModal}
          isCancelButton
          data-testid="cancel"
          disabled={isLoading}
        >
          {t('common.button.cancel')}
        </CancelButton>
      </ButtonWrapper>
    </ModalContainer>
  );
};

const LCCancellationAction = ({
  draftId,
  draft,
  lcCancellationId,
  history,
  form
}) => {
  const { t } = useTranslation();
  const [comment, setComment] = useState('');
  const hasDraftAction =
    DraftUtils.hasDraftAction(draft?.action.validatedBy) &&
    draft?.action.validatedBy.maker === null;

  const onButtonClick = () => {
    modalService.launchModal(({ closeModal }) => (
      <LCCancellationModal
        closeModal={closeModal}
        onConfirmClick={onConfirmClick}
      />
    ));
  };

  const onConfirmClick = async () => {
    const payload = {
      args: {},
      draftComment: DraftUtils.getDraftCommentPayload(comment)
    };
    if (hasDraftAction) {
      await draftService.updateDraft(draftId, payload);
    } else {
      await handleAsyncWorkflow(
        await httpService.cancelLc(lcCancellationId, payload)
      );
    }
    history.push('/ui/request/lclist');
  };

  const shouldShowButton =
    (hasDraftAction || !draft) && userService.maker && lcCancellationId;

  return shouldShowButton ? (
    <>
      <DraftComment
        commentList={draft?.action.draftComments}
        newComment={comment}
        onCommentChange={setComment}
      />
      <div className="dp-action-row dp-buttons">
        <button
          data-testid="cancelLC"
          className="vt-btn is-danger"
          onClick={onButtonClick}
        >
          {t('components.LcForm.ApplyActions.button.cancelDC')}
        </button>
      </div>
    </>
  ) : null;
};

export default LCCancellationAction;
