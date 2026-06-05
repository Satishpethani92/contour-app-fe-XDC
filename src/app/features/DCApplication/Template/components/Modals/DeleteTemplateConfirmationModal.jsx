import React from 'react';
import { unmountRoot } from 'src/app/utils/react18RootManager';
import { withTranslation } from 'react-i18next';
import { httpService } from 'Services';

import {
  AlertIcon,
  Button,
  CancelButton,
  Content,
  ErrorMessageItem,
  ErrorMessageWrapper,
  Header,
  HeaderItem
} from '../../../../../components/Common/Modal/Elements';

class DeleteTemplateConfirmationModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      errorMessage: null
    };
  }

  closeModal = () => unmountRoot(document.getElementById('overlap'));

  deleteTemplate = async () => {
    const { templateId, deleteTemplateCallback } = this.props;
    try {
      await httpService.deleteTemplate(templateId);
      this.closeModal();
      deleteTemplateCallback();
    } catch (error) {
      if (error.error === 404) {
        // already deleted
        this.closeModal();
        deleteTemplateCallback();
      } else {
        this.setState({
          errorMessage: {
            key: 'common.error.generalError',
            params: { error: error.error }
          }
        });
      }
    }
  };

  render() {
    const { t } = this.props;
    const { errorMessage } = this.state;

    return (
      <div className="overlap-shield">
        <div className="overlap">
          <Header>
            <HeaderItem>
              <AlertIcon />
            </HeaderItem>
            <HeaderItem>
              {t(
                'features.DCApplication.Template.components.Modals.DeleteTemplateConfirmationModal.header.deleteTemplate'
              )}
            </HeaderItem>
          </Header>
          <Content>
            {t(
              'features.DCApplication.Template.components.Modals.DeleteTemplateConfirmationModal.text.deleteTemplateContent'
            )}
          </Content>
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
          <Button onClick={this.deleteTemplate} className="vt-btn is-primary">
            {t(
              'features.DCApplication.Template.components.Modals.DeleteTemplateConfirmationModal.button.confirmDelete'
            )}
          </Button>
          <CancelButton onClick={this.closeModal}>
            {t('common.button.cancel')}
          </CancelButton>
        </div>
      </div>
    );
  }
}

export default withTranslation()(DeleteTemplateConfirmationModal);
