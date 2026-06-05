import React, { MouseEventHandler } from 'react';
import { WithTranslation, withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { formHeaderService } from 'src/appv2/services';

import styled from 'styled-components';

const IconWrapper = styled.div`
  svg {
    transform: ${(props: { isOpen: boolean }) =>
      props.isOpen && 'rotate(180deg)'};
  }
`;

const StyledButton = styled.button`
  svg,
  span {
    vertical-align: middle;
  }
`;

const fn = () => {};

type StateType = {
  title: string;
  printingTitle: string;
  isPrintable: boolean;
  createMessageFn: () => void;
  canSaveDraft: boolean;
  onDraftSave: MouseEventHandler;
  onDraftDelete: () => void;
  canSaveTemplate: boolean;
  saveTemplate: MouseEventHandler;
  canToggleSections: boolean;
  areSectionsOpen: boolean;
  toggleSections: () => void;
  custom: boolean;
  customButtons: any[];
  previousPath: string;
};

class BaseFormHeader<PropType> extends React.PureComponent<
  PropType & WithTranslation,
  StateType
> {
  constructor(props: PropType & WithTranslation) {
    super(props);
    this.state = {
      title: 'Contour',
      printingTitle: '',
      isPrintable: false,

      createMessageFn: fn,

      canSaveDraft: false,
      onDraftSave: fn,
      onDraftDelete: fn,

      canSaveTemplate: false,
      saveTemplate: fn,

      canToggleSections: false,
      areSectionsOpen: true,
      toggleSections: fn,

      custom: false,
      customButtons: [],
      previousPath: '/ui/request/lclist'
    };

    formHeaderService.addListener('TITLE', this.update);
    formHeaderService.addListener('DRAFT', this.toggleDraftSaving);
    formHeaderService.addListener('TEMPLATE', this.toggleTemplateSaving);
    formHeaderService.addListener('CREATEP2P', this.enableP2PMessageCreate);
    formHeaderService.addListener(
      'SECTION_TOGGLE',
      this.setSectionsToggleButton
    );
    formHeaderService.addListener(
      'RESET_SECTION_TOGGLE',
      this.resetSectionsToggleButton
    );
    formHeaderService.addListener('CUSTOM', this.setCustomButtons);
    formHeaderService.addListener('PREVIOUS_PATH', this.setPreviousPath);
  }

  update = (state: StateType) => {
    this.setState(state);
  };

  toggleDraftSaving = (options: {
    canSaveDraft: any;
    onDraftSave: any;
    onDraftDelete: any;
  }) => {
    this.setState({
      canSaveDraft: !!options.canSaveDraft,
      onDraftSave: options.onDraftSave || fn,
      onDraftDelete: options.onDraftDelete || fn
    });
  };

  toggleTemplateSaving = (options: {
    canSaveTemplate: any;
    saveTemplate: any;
  }) => {
    this.setState({
      canSaveTemplate: options.canSaveTemplate,
      saveTemplate: options.saveTemplate || fn
    });
  };

  enableP2PMessageCreate = (createMessageFn: any) => {
    this.setState({
      createMessageFn
    });
  };

  setSectionsToggleButton = (toggleSections: any) => {
    this.setState({
      canToggleSections: true,
      toggleSections
    });
  };

  resetSectionsToggleButton = () => {
    this.setState({
      canToggleSections: false,
      toggleSections: fn,
      areSectionsOpen: true
    });
  };

  onSectionsToggleButtonClicked = () => {
    this.state.toggleSections();
    this.setState(state => ({
      areSectionsOpen: !state.areSectionsOpen
    }));
  };

  setCustomButtons = (buttonOptions: any) => {
    this.setState({
      custom: true,
      customButtons: buttonOptions
    });
  };

  setPreviousPath = (data: { previousPath: any }) => {
    this.setState({
      previousPath: data.previousPath
    });
  };

  render() {
    const { t } = this.props;

    return (
      <div className="lc-form-header" id="form-header">
        {this.state.printingTitle && (
          <div className="is-flex print-only">{this.state.printingTitle}</div>
        )}
        <div className="lc-form-header-content">
          <div className="lc-form-header-content-item">
            <h1 className="title has-gap has-margin-right">
              {this.state.title}
            </h1>
            {this.state.canSaveDraft && (
              <StyledButton
                className="vt-btn is-small is-pure"
                data-testid="saveDraft"
                onClick={this.state.onDraftSave}
              >
                <SVG src="/assets/svgs/save.svg" className="icon has-gap"></SVG>
                <span className="has-gap">{t('common.button.saveDraft')}</span>
              </StyledButton>
            )}
            {this.state.canSaveTemplate && (
              <StyledButton
                className="vt-btn is-small is-pure"
                data-testid="saveDraft"
                onClick={this.state.saveTemplate}
              >
                <SVG
                  src="/assets/images/icons/addFile.svg"
                  className="icon has-gap"
                ></SVG>
                <span className="has-gap">
                  {t('common.button.saveTemplate')}
                </span>
              </StyledButton>
            )}
            {!!this.state.custom === true &&
              this.state.customButtons.length > 0 &&
              this.state.customButtons.map((button, index) => {
                const callback =
                  typeof button.callback === 'function'
                    ? button.callback
                    : () => {};
                return (
                  <button
                    className="vt-btn is-small is-pure"
                    onClick={callback}
                    key={index}
                  >
                    {button.icon && (
                      <SVG src={button.icon} className="icon has-gap"></SVG>
                    )}
                    <span className="has-gap">{button.text}</span>
                  </button>
                );
              })}
          </div>
          <div className="lc-form-header-content-item">
            {this.state.isPrintable && (
              <div className="page-option" onClick={window.print}>
                <SVG
                  src="/assets/svgs/android-print.svg"
                  className="icon ion-android-print"
                ></SVG>
                <span>{t('common.button.print')}</span>
              </div>
            )}
            {this.state.canToggleSections && (
              <div
                className="page-option"
                onClick={this.onSectionsToggleButtonClicked}
              >
                <IconWrapper isOpen={this.state.areSectionsOpen}>
                  <SVG src="/assets/svgs/expand.svg" />
                </IconWrapper>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}
export const FormHeader = withTranslation()(BaseFormHeader);
