import React from 'react';
import { withTranslation } from 'react-i18next';
import { httpService } from 'Services';

import {
  AlertIcon,
  Button,
  ButtonWrapper,
  CancelButton,
  Checkbox,
  CheckboxLabel,
  ErrorMessageItem,
  ErrorMessageWrapper,
  FieldTitle,
  Header,
  HeaderItem,
  StyledInput,
  ModalContainer
} from './Elements';

class SaveTemplateModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      templateTitle: props.templateTitle || '',
      isPrioritized: props.isPrioritized,
      isLoading: false,
      errorMessage: null
    };
  }

  onTemplateTitleChange = event => {
    this.setState({ templateTitle: event.target.value });
  };

  onPrioritizeBoxClick = () => {
    this.setState({ isPrioritized: !this.state.isPrioritized });
  };

  createTemplate = () => {
    const trimmedTitle = this.state.templateTitle.trim();
    if (trimmedTitle !== '') {
      this.setState({ isLoading: false }, async () => {
        try {
          await httpService.createTemplate(
            trimmedTitle,
            this.props.templateData,
            this.state.isPrioritized
          );
          this.props.closeModal();
          this.props.onTemplateActionComplete();
        } catch (error) {
          this.setState({
            errorMessage: {
              key: 'common.error.generalError',
              params: { error: error.error }
            }
          });
        }
      });
    } else {
      this.setState({
        errorMessage: { key: 'common.error.missingTitleError' }
      });
    }
  };

  updateTemplate = () => {
    const trimmedTitle = this.state.templateTitle.trim();
    if (trimmedTitle !== '') {
      this.setState({ isLoading: false }, async () => {
        try {
          await httpService.updateTemplate(
            this.props.templateId,
            trimmedTitle,
            this.props.templateData,
            this.state.isPrioritized
          );
          this.props.closeModal();
          this.props.onTemplateActionComplete();
        } catch (error) {
          if (error.error === 404) {
            this.setState({
              errorMessage: { key: 'common.error.deletedTemplateError' }
            });
          } else {
            this.setState({
              errorMessage: {
                key: 'common.error.generalError',
                params: { error: error.error }
              }
            });
          }
        }
      });
    } else {
      this.setState({
        errorMessage: { key: 'common.error.missingTitleError' }
      });
    }
  };

  render() {
    const { templateAction, t } = this.props;
    const { templateTitle, isPrioritized, isLoading, errorMessage } =
      this.state;

    return (
      <ModalContainer width={'498px'}>
        <Header>
          <HeaderItem>{t('common.label.saveTemplate')}</HeaderItem>
        </Header>
        <FieldTitle>
          {t('components.Common.Modal.SaveTemplateModal.label.title')}
        </FieldTitle>
        <StyledInput
          onChange={this.onTemplateTitleChange}
          value={templateTitle}
        />
        <div>
          <Checkbox
            type="checkbox"
            onClick={this.onPrioritizeBoxClick}
            checked={isPrioritized}
          />
          <CheckboxLabel>
            {t(
              'components.Common.Modal.SaveTemplateModal.label.prioritizeTemplate'
            )}
          </CheckboxLabel>
        </div>
        {errorMessage && (
          <ErrorMessageWrapper>
            <ErrorMessageItem>
              <AlertIcon size={14} color={'#ff565d'} />
            </ErrorMessageItem>
            <ErrorMessageItem>
              {t(errorMessage.key, errorMessage.params || {})}
            </ErrorMessageItem>
          </ErrorMessageWrapper>
        )}
        <ButtonWrapper>
          {templateAction === 'create' ? (
            <Button onClick={this.createTemplate} className="vt-btn is-primary">
              {t('common.button.save')}
            </Button>
          ) : (
            <>
              <Button
                onClick={this.updateTemplate}
                className="vt-btn is-primary"
              >
                {t('common.button.save')}
              </Button>
              <Button
                onClick={this.createTemplate}
                className="vt-btn is-primary"
              >
                {t('common.button.saveAsNew')}
              </Button>
            </>
          )}
          <CancelButton
            onClick={this.props.closeModal}
            isCancelButton
            disable={isLoading}
          >
            {t('common.button.cancel')}
          </CancelButton>
        </ButtonWrapper>
      </ModalContainer>
    );
  }
}

SaveTemplateModal.defaultProps = {
  onTemplateActionComplete: () => {}
};

export default withTranslation()(SaveTemplateModal);
