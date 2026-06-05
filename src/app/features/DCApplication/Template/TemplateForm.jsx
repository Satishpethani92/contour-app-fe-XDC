import { compose } from '@reduxjs/toolkit';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { httpService, userService } from 'Services';
import styled from 'styled-components';

import SaveTemplateModal from '../../../components/Common/Modal/SaveTemplateModal';
import TemplateNotFoundModal from '../../../components/Common/Modal/TemplateNotFoundModal';
import LcForm from '../../../components/LcForm';
import withDCAccessCheck from '../../../hocs/withDCAccessCheck';
import withHeader from '../../../hocs/withHeader';
import modalService from '../../../services/modal.service';

class TemplateForm extends React.Component {
  constructor(props) {
    super(props);
    const { currentIdentity } = this.props;

    this.state = {
      templateId: null,
      templateTitle: '',
      formInput: {
        content: {
          applicationDate: '',
          applicant: userService.identity,
          requestedBy: userService.identity,
          parties: {
            applicant: userService.identity,
            availableWithBank: undefined
          },
          partyAddresses: {
            applicant: currentIdentity?.membershipMetadata?.address
          },
          applicantIdentifierType:
            currentIdentity?.membershipMetadata?.otherIdentifierType,
          applicantLEI: currentIdentity?.membershipMetadata?.aliases?.LEI,
          applicantSWIFTBEI:
            currentIdentity?.membershipMetadata?.aliases?.SWIFT_BEI,
          applicantLegalName: currentIdentity?.membershipMetadata?.legalName,
          applicableRules: 'EUCP_LATEST_VERSION'
        },
        isFlexibleWorkflow: true
      },
      isCreateTemplateForm: props.match.path.indexOf('/create') !== -1
    };
  }

  async componentDidMount() {
    const searchParams = new URLSearchParams(this.props.location.search);
    const templateId = searchParams.get('template');
    if (templateId) {
      try {
        const template = await httpService.getTemplateById(templateId);
        this.setState({
          template,
          templateTitle: template.title,
          isFlexibleWorkflow: template.data.isFlexibleWorkflow || false
        });
      } catch (err) {
        if (err.error === 404) {
          modalService.launchModal(({ closeModal }) => {
            return (
              <TemplateNotFoundModal
                closeModal={closeModal}
                onConfirmationButtonClick={
                  this.navigateToTemplateManagementPage
                }
              />
            );
          });
        }
      }
    }
  }

  onFlexibleWorkflowChange = checked => {
    this.setState({ isFlexibleWorkflow: checked });
  };

  onFormInputChange = input => {
    this.setState({
      formInput: Object.assign(this.state.formInput, {
        content: input
      })
    });
  };

  onTemplateTitleChange = event => {
    this.setState({ templateTitle: event.target.value });
  };

  navigateToTemplateManagementPage = () => {
    this.props.history.push('/ui/requests/templates');
  };

  onUpdateButtonClick = async () => {
    const { template, templateTitle, formInput, isFlexibleWorkflow } =
      this.state;
    modalService.launchModal(({ closeModal }) => {
      return (
        <SaveTemplateModal
          closeModal={closeModal}
          templateAction={'update'}
          isPrioritized={template.starred}
          templateTitle={templateTitle}
          templateId={template.id}
          templateData={{ ...formInput.content, isFlexibleWorkflow }}
          onTemplateTitleChange={this.onTemplateTitleChange}
          onTemplateActionComplete={this.navigateToTemplateManagementPage}
        />
      );
    });
  };

  onCreateButtonClick = async () => {
    const { templateTitle, formInput, isFlexibleWorkflow } = this.state;
    modalService.launchModal(({ closeModal }) => {
      return (
        <SaveTemplateModal
          closeModal={closeModal}
          templateAction={'create'}
          templateId={null}
          templateTitle={templateTitle}
          isPrioritized={false}
          templateData={{ ...formInput.content, isFlexibleWorkflow }}
          onTemplateTitleChange={this.onTemplateTitleChange}
          onTemplateActionComplete={this.navigateToTemplateManagementPage}
        />
      );
    });
  };

  render() {
    const { t } = this.props;
    const { formInput, isCreateTemplateForm, isFlexibleWorkflow } = this.state;
    const headerTitle = isCreateTemplateForm
      ? 'features.DCApplication.Template.TemplateForm.header.newTemplate'
      : 'features.DCApplication.Template.TemplateForm.header.editTemplate';
    return (
      <Wrapper>
        <Title>{t(headerTitle)}</Title>
        <LcForm
          form="template"
          content={formInput.content}
          isFlexibleWorkflow={isFlexibleWorkflow}
          onFormInputChange={this.onFormInputChange}
          onFlexibleWorkflowChange={this.onFlexibleWorkflowChange}
        />
        <div className={'dp-action-row dp-buttons'}>
          {isCreateTemplateForm ? (
            <button
              className={'vt-btn is-primary'}
              onClick={this.onCreateButtonClick}
            >
              {t('common.button.create')}
            </button>
          ) : (
            <button
              className={'vt-btn is-primary'}
              onClick={this.onUpdateButtonClick}
            >
              {t('common.button.update')}
            </button>
          )}
        </div>
      </Wrapper>
    );
  }
}

export const Wrapper = styled.div`
  margin: 16px;
  padding: 0 16px 16px;
  border-radius: 9px;
  box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
`;

export const Title = styled.div`
  font-size: 18px;
  font-weight: bold;
  color: #4a4a4a;
  padding: 24px 8px;
`;

const mapStateToProps = state => ({
  currentIdentity: state.identity.currentIdentity
});

export default compose(
  withDCAccessCheck(),
  withHeader,
  withTranslation(),
  connect(mapStateToProps)
)(TemplateForm);
