import React from 'react';
import { useTranslation } from 'react-i18next';

import Modal from '../../../../../ui/components/common/Modal';
import Button from '../../../../../ui/components/styled/Button';
import { HeaderMd, TextMd } from '../../../../../ui/components/styled/Texts';

export const DeleteConfirmationModal = ({
  deleteModalIsOpen,
  setIsDeleteModalOpen,
  onDelete,
  closeDeleteModal,
  email
}) => {
  const { t } = useTranslation();
  return (
    <Modal
      modalIsOpen={deleteModalIsOpen}
      closeModal={closeDeleteModal}
      category="sm"
    >
      <div className="form" data-testid="delete-modal">
        <div className="form__item" data-testid="delete-modal-header">
          <HeaderMd>
            {t(
              'features.Settings.Shared.SharedMailbox.MailboxForm.header.removeSharedMailbox'
            )}
          </HeaderMd>
        </div>
        <div className="form__item" data-testid="delete-modal-message">
          <TextMd>
            {t(
              'features.Settings.Shared.SharedMailbox.MailboxForm.message.confirmSendDeleteRequest',
              { email }
            )}
          </TextMd>
        </div>
        <div className="form__item" data-testid="delete-modal-buttons">
          <Button
            category="primary"
            onClick={() => {
              onDelete();
              setIsDeleteModalOpen(false);
            }}
            data-testid="remove-address"
          >
            {t(
              'features.Settings.Shared.SharedMailbox.MailboxForm.removeAddress'
            )}
          </Button>
          <span className="ml-2">
            <Button
              category="secondary"
              onClick={closeDeleteModal}
              data-testid="cancel"
            >
              {t('common.button.cancel')}
            </Button>
          </span>
        </div>
      </div>
    </Modal>
  );
};

export const UpdateConfirmationModal = ({
  modalTitle,
  modalIsOpen,
  setIsModalOpen,
  sharedMailboxDetails,
  confirmMsg,
  handleRequest
}) => {
  const { t } = useTranslation();
  let isChangeRequestConfirmed = true;
  return (
    <Modal
      modalIsOpen={modalIsOpen}
      closeModal={() => setIsModalOpen(false)}
      category="sm"
    >
      <div className="form" data-testid="confirm-modal-wrapper">
        <div className="form__item" data-testid="confirm-modal-header">
          <HeaderMd>{t(modalTitle)}</HeaderMd>
        </div>
        <div className="form__item" data-testid="confirm-modal-message">
          <TextMd>
            {t(confirmMsg, {
              email:
                sharedMailboxDetails?.newEmail || sharedMailboxDetails?.email
            })}
          </TextMd>
        </div>
        <div className="form__item" data-testid="confirm-modal-buttons">
          {modalTitle ===
          'features.Settings.Shared.SharedMailbox.PendingRequest.header.approveRequest' ? (
            <Button
              category="primary"
              onClick={() => handleRequest(isChangeRequestConfirmed)}
              data-testid="approve"
            >
              {t('common.text.approveRequest')}
            </Button>
          ) : (
            <Button
              category="primary"
              onClick={() => handleRequest(!isChangeRequestConfirmed)}
              data-testid="reject"
            >
              {t('common.text.rejectRequest')}
            </Button>
          )}
          <span className="ml-2">
            <Button category="secondary" onClick={e => setIsModalOpen(false)}>
              {t('common.button.cancel')}
            </Button>
          </span>
        </div>
      </div>
    </Modal>
  );
};
