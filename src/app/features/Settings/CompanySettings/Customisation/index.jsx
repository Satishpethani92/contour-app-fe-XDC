import Textbox from 'Components/Common/Textbox';
import React from 'react';
import { connect } from 'react-redux';
import { withTranslation } from 'react-i18next';
import { Prompt } from 'react-router-dom';
import styled from 'styled-components';
import { $expose } from 'Tools';
import { appCustomizationSelector, customizeApp } from 'src/appv2/modules/app';
import { setSiteCustomization } from 'src/appv2/services';

import modalService from '../../../../services/modal.service';
import CompanySettingsButton from '../components/CompanySettingsButton';
import CompanySettingsConfirmationModal from '../components/CompanySettingsConfirmationModal';
import { Title, Wrapper, SectionSeparator } from '../components/Elements';

import ThemePreview from './ThemePreview';
import ThemeSettings from './ThemeSettings';

const DEFAULT_EMAIL_FOOTER =
  'Please do not reply to this email as it is auto-generated.\n\nFor enquiries, please visit http://support.contour.network.';

const FILE_SIZE_CEIL = 5000000;

class CustomSettings extends React.Component {
  constructor(props) {
    super(props);
    const { currentCustomization } = props;
    this.state = {
      logo: currentCustomization.logo,
      primaryColor: currentCustomization.primaryColor,
      secondaryColor: currentCustomization.secondaryColor,
      emailFooter: currentCustomization.customEmailFooter,

      isLogoUpdated: false,
      isFormDirty: false,
      isColorPickerExpanded: false
    };
    this.fileInputRef = React.createRef();
    this.colorInputRef = React.createRef();
    $expose('customSettings', this);
  }

  componentDidMount() {
    if (document && document.body) {
      document.body.addEventListener(
        'mousedown',
        this.handleClickOutsideOfColorInput
      );
    }
  }

  componentWillUnmount() {
    if (document && document.body) {
      document.body.removeEventListener(
        'mousedown',
        this.handleClickOutsideOfColorInput
      );
    }
  }

  componentDidUpdate() {
    const { currentCustomization } = this.props;
    const isFormDirty =
      this.state.primaryColor !== currentCustomization.primaryColor ||
      this.state.secondaryColor !== currentCustomization.secondaryColor ||
      this.state.emailFooter !== currentCustomization.customEmailFooter ||
      this.state.isLogoUpdated;

    if (isFormDirty !== this.state.isFormDirty) {
      this.setState({ isFormDirty });
    }
  }

  handleClickOutsideOfColorInput = event => {
    if (
      this.state.isColorPickerExpanded &&
      this.colorInputRef &&
      event.target instanceof Node &&
      this.colorInputRef.current &&
      !this.colorInputRef.current.contains(event.target)
    ) {
      this.toggleColorPanel(event);
    }
  };

  onFileUploadClick = () => {
    this.fileInputRef.current.click();
  };

  onLogoChange = () => {
    let file = this.fileInputRef.current.files[0];
    let reader = new FileReader();

    reader.addEventListener('load', () => {
      if (this.state.logo !== reader.result) {
        this.setState({
          logo: reader.result,
          isLogoUpdated: true
        });
      }
    });

    reader.readAsDataURL(file);
  };

  onPrimaryColorChange = event => {
    this.setState({
      primaryColor: event.hex
    });
  };

  onSecondaryColorChange = event => {
    this.setState({
      secondaryColor: event.target.value
    });
  };

  toggleColorPanel = () => {
    const isColorPickerExpanded = this.state.isColorPickerExpanded;
    this.setState({
      isColorPickerExpanded: !isColorPickerExpanded
    });
  };

  onEmailFooterChange = e => {
    this.setState({
      emailFooter: e.target.value
    });
  };

  onSaveClick = () => {
    modalService.launchModal(({ closeModal }) => (
      <CompanySettingsConfirmationModal
        header={'features.Settings.updateModal.header'}
        description={'features.Settings.updateModal.description'}
        closeModal={closeModal}
        onConfirmClick={this.save}
      />
    ));
  };

  save = async () => {
    const { t } = this.props;
    if (
      this.fileInputRef.current?.files?.[0] &&
      this.fileInputRef.current.files[0].size >= FILE_SIZE_CEIL
    ) {
      throw new Error(
        t(
          'features.Settings.CompanySettings.Security.components.FileUpload.error.invalidFileSize',
          { fileSize: '5mb' }
        )
      );
    }

    let logo;
    const { currentCustomization, onSubmittedNewStyle } = this.props;
    if (this.state.logo === currentCustomization.logo) {
      logo = null;
    } else if (this.state.logo) {
      logo = this.state.logo.replace('data:image/png;base64,', '');
    }

    let style = {
      logo,
      primaryColor: this.state.primaryColor,
      secondaryColor: this.state.secondaryColor,
      customEmailFooter: this.state.emailFooter
    };

    await setSiteCustomization(style);
    this.setState({
      isFormDirty: false,
      isLogoUpdated: false
    });
    onSubmittedNewStyle();
  };

  onResetClick = () => {
    modalService.launchModal(({ closeModal }) => (
      <CompanySettingsConfirmationModal
        header={
          'features.Settings.CompanySettings.Customisation.resetModal.header'
        }
        description={
          'features.Settings.CompanySettings.Customisation.resetModal.description'
        }
        closeModal={closeModal}
        onConfirmClick={this.reset}
      />
    ));
  };

  reset = () => {
    const { currentCustomization } = this.props;
    this.setState({
      errorMessage: null,
      logo: currentCustomization.logo,
      primaryColor: currentCustomization.primaryColor,
      secondaryColor: currentCustomization.secondaryColor,
      emailFooter: currentCustomization.emailFooter,
      isLogoUpdated: false,
      isColorPickerExpanded: false
    });
  };

  render() {
    const { t } = this.props;
    const {
      logo,
      primaryColor,
      secondaryColor,
      emailFooter,
      isColorPickerExpanded,
      isFormDirty
    } = this.state;

    return (
      <Wrapper>
        <Prompt
          when={isFormDirty}
          message={location => {
            return location.pathname.includes('/ui/company/customisation')
              ? true
              : t('common.text.areYouSureToLeavePage');
          }}
        />
        <Section>
          <Title>
            {t(
              'features.Settings.CompanySettings.Customisation.header.colorTheme'
            )}
          </Title>
          <div id="theme-container">
            <div className="lc-form-row is-a-flex-start">
              <Column>
                <ThemeSettings
                  colorInputRef={this.colorInputRef}
                  fileInputRef={this.fileInputRef}
                  logo={logo}
                  primaryColor={primaryColor}
                  secondaryColor={secondaryColor}
                  isColorPickerExpanded={isColorPickerExpanded}
                  onFileUploadClick={this.onFileUploadClick}
                  onPrimaryColorChange={this.onPrimaryColorChange}
                  onSecondaryColorChange={this.onSecondaryColorChange}
                  onLogoChange={this.onLogoChange}
                  toggleColorPanel={this.toggleColorPanel}
                />
              </Column>
              <Column>
                <ThemePreview
                  primaryColor={primaryColor}
                  secondaryColor={secondaryColor}
                  backgroundImage={`url(${this.state.logo})`}
                />
              </Column>
            </div>
          </div>
        </Section>
        <SectionSeparator />
        <Section>
          <Title>{t('common.label.email')}</Title>
          <label className="lc-form-label">
            {t(
              'features.Settings.CompanySettings.Customisation.label.emailFooter'
            )}
          </label>
          <StyledTextbox
            element="textarea"
            value={emailFooter}
            placeholder={DEFAULT_EMAIL_FOOTER}
            onChange={this.onEmailFooterChange}
          />
        </Section>
        <Section>
          <div className="vt-row no-print">
            <div className="dp-action-row dp-buttons">
              <CompanySettingsButton
                data-testid="reset"
                onClick={this.onResetClick}
                disabled={this.state.loading || !this.state.isFormDirty}
                secondary
              >
                {t('common.button.reset')}
              </CompanySettingsButton>
              <CompanySettingsButton
                data-testid="save"
                onClick={this.onSaveClick}
                disabled={this.state.loading || !this.state.isFormDirty}
              >
                {t('common.button.save')}
              </CompanySettingsButton>
            </div>
          </div>
        </Section>
      </Wrapper>
    );
  }
}

const StyledTextbox = styled(Textbox)`
  padding: 8px 16px;
  width: 100%;
  font-family: inherit;
  line-height: 20px;
  border-radius: 3px;
  border: solid 1px #eeeeee;
  outline: none;
  resize: none;
`;

const Section = styled.div`
  padding: 40px 90px 16px;
`;

const Column = styled.div`
  width: 50%;
  flex: 50%;
  max-width: 50%;
  min-width: 350px;
`;

export default withTranslation()(
  connect(
    state => ({
      currentCustomization: appCustomizationSelector(state)
    }),
    dispatch => ({
      onSubmittedNewStyle: () => dispatch(customizeApp())
    })
  )(CustomSettings)
);
