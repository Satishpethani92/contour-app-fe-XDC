import ReviewFiles from 'Components/LcForm/ReviewFiles';
import UploadFiles from 'Components/LcForm/UploadFiles';
import { get, set } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { dpwip, formHeaderService } from 'Services';
import { DOCUMENT_TRANSFER_TYPES_KEYS } from 'src/app/enum';
import { $expose } from 'Tools';

import { MIME_TYPE } from '../../constant/common';
import DocumentConditions from '../../features/DP/components/DocumentConditions';
import { FieldTitleItem } from '../../features/DP/components/Elements';
import TransferForm from '../../features/DP/components/TransferForm';
import FieldHintIcon from '../Common/FieldHintIcon';
import MailingOptions from '../Common/MailingOptions';

class PDFUpload extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      label: this.props.label,
      value: this.props.value || {},
      minLength: this.props.minLength,
      loading: false,
      message: null,
      missingItems: []
    };

    $expose('PDFUpload', this);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.value) {
      this.setState({
        value: nextProps.value
      });
    }
  }

  validate = () => {
    if (!get(this.state, 'value.documentMailingType')) {
      return Promise.reject(['documentMailingType', 'attachments']);
    }

    if (
      get(this.state, 'value.documentMailingType') ===
        DOCUMENT_TRANSFER_TYPES_KEYS.DIGITAL_COPY_FOR_PRESENTATION &&
      get(this.state, 'value.attachments.length', 0) < this.state.minLength
    ) {
      return Promise.reject(['attachments']);
    } else if (
      get(this.state, 'value.documentMailingType') ===
        DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR &&
      !get(this.state, 'value.transferMode')
    ) {
      return Promise.reject(['transferMode']);
    } else {
      return Promise.resolve();
    }
  };

  onDocumentMailingTypeChange = event => {
    let value = get(this.state, 'value', {});
    let mailingType = event.target.value;

    set(value, 'documentMailingType', mailingType);

    if (
      [
        DOCUMENT_TRANSFER_TYPES_KEYS.PAPER_COPY_MAILED_OR_CONTOUR,
        DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR,
        DOCUMENT_TRANSFER_TYPES_KEYS.DOCUMENT_NOT_AVAILABLE
      ].includes(mailingType)
    ) {
      set(value, 'attachments', []);
    }

    this.setState({ value });
  };

  onFileChange = attachments => {
    let value = get(this.state, 'value', {});
    set(value, 'attachments', attachments);
    this.setState({ value });
  };

  onTransferModeChange = transferMode => {
    let value = get(this.state, 'value', {});
    set(value, 'transferMode', transferMode);
    this.setState({ value });
  };

  onTransferReferenceChange = event => {
    let value = get(this.state, 'value', {});
    set(value, 'transferReference', event.target.value);
    this.setState({ value });
  };

  fireDiscrepancy = () => {
    this.props.discrepancyChange([
      {
        message:
          'Required document ' +
          this.props.kind +
          (this.props.subtype ? `(${this.props.subtype})` : '') +
          ' is missing.',
        _type: 'MissingDoc',
        type: this.props.kind,
        subtype: this.props.subtype
      }
    ]);
  };

  clickSave = () => {
    const { t } = this.props;
    this.validate()
      .then(() => {
        this.setState({
          missingItems: []
        });
        this.props.onChange(this.state.value, true);
        if (this.state.value === null) {
          this.fireDiscrepancy();
        } else {
          this.props.discrepancyChange([]);
        }
      })
      .catch(missingItems => {
        this.props.onChange(this.state.value);
        this.setState({
          missingItems
        });
        this.props.onError(t('common.error.completeAllRequiredFields'));
      });
  };

  // If it decided to skip, then should pass an empty value to its container.
  clickSkip = () => {
    const { t } = this.props;
    let confirm = true;

    if (
      this.state.value.attachments &&
      this.state.value.attachments.length > 0
    ) {
      confirm = window.confirm(t('common.text.areYouSureToLeave'));
    }

    if (confirm) {
      this.setState({ value: null }, () => {
        this.props.onChange(this.state.value, true);
        this.fireDiscrepancy();
      });
    }
  };

  saveDraft = async () => {
    const { t } = this.props;
    this.setState({
      loading: true,
      message: null
    });

    let value = {
      ...this.state.value,
      __name__: this.props.name
    };
    let response = await dpwip.saveDraft(this.props.kind, value);
    let message = null;

    switch (response.type) {
      case 'SUCCESS':
        message = <b className="is-text-success">{t(response.message)}</b>;
        break;
      case 'ERROR':
        message = <b className="is-text-danger">{t(response.message)}</b>;
        break;
    }

    this.setState({
      loading: false,
      message
    });
  };

  render() {
    const { t } = this.props;
    const discrepancies = this.props.discrepancies || [];
    formHeaderService.toggleDraft(!this.props.disabled, {
      onDraftSave: this.saveDraft.bind(this)
    });

    return (
      <React.Fragment>
        <DocumentConditions conditions={this.props.description} />

        {this.props.allowOffline && (
          <MailingOptions
            fieldName={this.props.name}
            currentChecked={this.state.value.documentMailingType}
            disabled={this.props.disabled}
            inputClassName={
              this.state.missingItems.includes('documentMailingType')
                ? 'is-error'
                : ''
            }
            onChange={this.onDocumentMailingTypeChange}
            isTransferFormAvailable={this.props.isTransferFormAvailable}
          />
        )}
        {DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR ===
          this.state.value.documentMailingType && (
          <TransferForm
            transferReference={this.state.value.transferReference}
            transferMode={this.state.value.transferMode}
            missingItems={this.state.missingItems}
            onModeChange={this.onTransferModeChange}
            onReferenceChange={this.onTransferReferenceChange}
            disabled={
              this.props.canPartyEditTransferForm
                ? !this.props.isTransferFormEditable
                : this.props.disabled
            }
            loading={this.props.loading}
          />
        )}
        {!this.props.disabled &&
          [
            'DIGITAL_COPY_FOR_PRESENTATION',
            'DIGITAL_COPY_FOR_PRESENTATION_WITH_MAIL_OR_CONTOUR'
          ].includes(this.state.value.documentMailingType) && (
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">
                  <FieldTitleItem>
                    {t('common.label.suffix', {
                      value: t('common.label.uploadDocuments'),
                      suffix: t('common.DP.text.uploadRestrictions')
                    })}
                  </FieldTitleItem>
                  {(this.state.missingItems.includes('attachments') ||
                    discrepancies.find(x => x._type === 'MissingDoc')) && (
                    <FieldHintIcon type="danger" />
                  )}
                </div>
                <UploadFiles
                  attached={get(this.state, 'value.attachments')}
                  files={this.onFileChange}
                  canRemove={this.props.canRemove}
                  hasError={this.state.missingItems.includes('attachments')}
                  accept={MIME_TYPE.pdf}
                />
              </div>
            </div>
          )}
        {this.props.disabled && (
          <div className="lc-form-row">
            <div className="vt-col is-12">
              <ReviewFiles
                files={get(this.state, 'value.attachments')}
                previousFiles={this.props.previousFiles}
                expanded={false}
                highlightChanges={this.props.highlightChanges}
              />
            </div>
          </div>
        )}
        {this.props.disabled &&
          get(this.state.value, 'attachments.length', 0) === 0 &&
          get(this.props.previousFiles, 'length', 0) === 0 &&
          !this.props.allowOffline && (
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div>{t('common.text.noFileUploaded')}</div>
              </div>
            </div>
          )}

        {this.state.message && (
          <div className="mt-20 has-padding-vertical">
            <div className="vt-col is-12">{this.state.message}</div>
          </div>
        )}

        {(this.props.canPartyEditTransferForm
          ? this.props.isTransferFormEditable
          : !this.props.disabled) && (
          <div className="lc-form-footer">
            <div className="vt-col is-12">
              <button
                data-testid="saveAndNext"
                className="vt-btn is-primary"
                type="button"
                onClick={this.clickSave}
              >
                {t('common.button.saveAndNext')}
              </button>
              {!this.props.allowOffline && (
                <button
                  data-testid="skipAndNext"
                  className="vt-btn is-primary"
                  type="button"
                  onClick={this.clickSkip}
                  disabled={get(this.state.value, 'attachments.length') > 0}
                >
                  {t('')}
                </button>
              )}
            </div>
          </div>
        )}
      </React.Fragment>
    );
  }
}

export default withTranslation('', { withRef: true })(PDFUpload);
