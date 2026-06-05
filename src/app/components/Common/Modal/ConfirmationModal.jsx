import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { customService, loadingService } from '../../../services';
import Button from '../Button';

import {
  ModalContainer,
  Header,
  AlertIcon,
  HeaderItem,
  Description,
  ErrorMessageWrapper,
  ErrorMessageItem
} from './Elements';

const ConfirmationModal = ({
  header,
  headerParams,
  description,
  descriptionParams,
  closeModal,
  onConfirmClick,
  onCancelClick = closeModal,
  primaryColor = customService.primary_color,
  secondaryColor = customService.secondary_color
}) => {
  const [errorMessage, setErrorMessage] = useState();
  const [isLoading, setIsLoading] = useState();
  const { t } = useTranslation();

  const handleConfirmClick = async () => {
    try {
      setIsLoading(true);
      loadingService.show();
      await onConfirmClick();
      loadingService.hide();
      closeModal();
    } catch (error) {
      setIsLoading(false);
      loadingService.hide();
      setErrorMessage(error.message);
    }
  };

  return (
    <ModalContainer>
      <Header>
        <HeaderItem>
          <AlertIcon />
        </HeaderItem>
        <HeaderItem>{t(header, headerParams)}</HeaderItem>
      </Header>
      <Description>{t(description, descriptionParams)}</Description>
      {errorMessage && (
        <ErrorMessageWrapper>
          <ErrorMessageItem>
            <AlertIcon size={14} color={'#ff565d'} />
          </ErrorMessageItem>
          <ErrorMessageItem>{errorMessage}</ErrorMessageItem>
        </ErrorMessageWrapper>
      )}
      {errorMessage ? (
        <ButtonWrapper>
          <Button
            data-testid="ok-button"
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            onClick={onCancelClick}
          >
            {t('common.button.ok')}
          </Button>
        </ButtonWrapper>
      ) : (
        <ButtonWrapper>
          <Button
            disabled={isLoading}
            data-testid="cancel-button"
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            secondary={true}
            onClick={onCancelClick}
          >
            {t('common.button.cancel')}
          </Button>
          <Button
            disabled={isLoading}
            data-testid="confirm-button"
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            onClick={handleConfirmClick}
          >
            {t('common.button.confirm')}
          </Button>
        </ButtonWrapper>
      )}
    </ModalContainer>
  );
};

const ButtonWrapper = styled.div`
  float: right;
  margin-top: 32px;
`;

export default ConfirmationModal;
