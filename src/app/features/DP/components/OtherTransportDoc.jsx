import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import ReviewFiles from 'Components/LcForm/ReviewFiles';
import UploadFiles from 'Components/LcForm/UploadFiles';
import isAfter from 'date-fns/isAfter';
import { get, set } from 'lodash';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import ReactTooltip from 'react-tooltip';
import { dpwip, formHeaderService } from 'Services';
import { $expose } from 'Tools';

import { TextField } from '../../../components/Common/Field';
import FieldHintIcon from '../../../components/Common/FieldHintIcon';
import MailingOptions from '../../../components/Common/MailingOptions';
import Textbox from '../../../components/Common/Textbox';
import { MIME_TYPE } from '../../../constant/common';
import {
  dateStringToLocalDateTime,
  dateTimeToDateString
} from '../../../wrappers/datefns';
import { DOCUMENT_TRANSFER_TYPES_KEYS } from 'src/app/enum';
import DocumentConditions from './DocumentConditions';
import { FieldTitleItem } from './Elements';
import TransferForm from './TransferForm';
import { compose } from '@reduxjs/toolkit';
import autobind from 'src/app/decorators/autobind';

const I18N_KEY_OPTIONAL = 'common.label.optional';

class OtherTransportDoc extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      form: this.props.form,
      itemsRequired: ['billOfLadingID', 'shipmentDate'],
      originalOtherTransportDoc: {},
      otherTransportDoc: {
        mailingType: get(this.props.content, 'mailingType'),
        // form data under DIGITAL_COPY_FOR_PRESENTATION
        billOfLadingID: get(this.props.content, 'billOfLadingID', ''),
        shipmentDate: get(this.props.content, 'shipmentDate', null),
        lastShipmentDate: get(this.props, 'origin.lastShipmentDate', ''),
        portLoading:
          get(this.props, 'origin.portLoading') ||
          get(this.props, 'content.portLoading') ||
          '',
        portDischarge:
          get(this.props, 'origin.portDischarge') ||
          get(this.props, 'content.portDischarge') ||
          '',
        attachments: get(this.props.content, 'attachments', []),
        // form data under PAPER_COPY_MAILED_OR_CONTOUR
        transferMode: get(this.props.content, 'transferMode', ''),
        transferReference: get(this.props.content, 'transferReference', '')
      },
      message: null,
      missingItems: [],
      disabled: this.props.disabled || false,
      loading: false,
      files: get(this.props, 'content.attachments', [])
    };

    $expose('otherTransportDoc', this);
  }

  componentDidMount() {
    if (
      ['view', 'approve', 'draftVerify', 'draftApprove'].includes(
        this.state.form
      )
    ) {
      this.setState({
        disabled: true,
        files: this.state.otherTransportDoc.attachments
      });
    } else if (
      this.state.form === 'revise' ||
      this.state.form === 'draftEdit'
    ) {
      this.setState({
        originalOtherTransportDoc: Object.assign(
          this.state.originalOtherTransportDoc,
          {
            mailingType: get(this.props.content, 'mailingType'),
            billOfLadingID: get(this.props.content, 'billOfLadingID'),
            shipmentDate: get(this.props.content, 'shipmentDate', null),
            lastShipmentDate: get(this.props, 'origin.lastShipmentDate', null),
            portLoading:
              get(this.props, 'origin.portLoading') ||
              get(this.props, 'content.portLoading') ||
              '',
            portDischarge:
              get(this.props, 'origin.portDischarge') ||
              get(this.props, 'content.portDischarge') ||
              '',
            attachments: get(this.props.content, 'attachments[0]')
          }
        )
      });
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    this.setState({
      disabled: nextProps.disabled,
      otherTransportDoc: {
        mailingType: get(nextProps, 'content.mailingType'),
        billOfLadingID: get(nextProps, 'content.billOfLadingID', ''),
        shipmentDate: get(nextProps, 'content.shipmentDate', null),
        lastShipmentDate: get(nextProps, 'content.lastShipmentDate', null),
        portLoading: get(
          nextProps,
          'content.portLoading',
          get(this.props, 'origin.portLoading')
        ),
        portDischarge: get(
          nextProps,
          'content.portDischarge',
          get(this.props, 'origin.portDischarge')
        ),
        attachments: get(nextProps, 'content.attachments', []),
        transferMode: get(nextProps, 'content.transferMode', ''),
        transferReference: get(nextProps, 'content.transferReference', '')
      },
      files: get(nextProps, 'content.attachments', [])
    });
  }

  getMissingItems() {
    const missingItems = [];
    const mailingType = get(this.state, 'otherTransportDoc.mailingType');

    if (
      ['PAPER_COPY_MAILED_OR_CONTOUR', 'DOCUMENT_NOT_AVAILABLE'].includes(
        mailingType
      )
    ) {
      return missingItems;
    }

    if (
      DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR ===
      mailingType
    ) {
      if (!this.state.otherTransportDoc.transferMode) {
        missingItems.push('transferMode');
      }

      return missingItems;
    }

    for (let i = 0; i < this.state.itemsRequired.length; i++) {
      if (!this.state.otherTransportDoc[this.state.itemsRequired[i]])
        missingItems.push(this.state.itemsRequired[i]);
    }
    if (!this.state.otherTransportDoc.attachments.length) {
      missingItems.push('attachments');
    }
    return missingItems;
  }

  changeBlNo(event) {
    this.setState({
      otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
        billOfLadingID: event.target.value
      })
    });
  }

  changeShipmentDate(date) {
    this.setState({
      otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
        shipmentDate: date
      })
    });
  }

  changeLoadingPlace(event) {
    let place = event.target.value;
    if (place.length <= 520) {
      this.setState({
        otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
          portLoading: place
        })
      });
    }
  }

  changeDischargePlace(event) {
    let place = event.target.value;
    if (place.length <= 520) {
      this.setState({
        otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
          portDischarge: place
        })
      });
    }
  }

  changeFiles(files) {
    this.setState({
      otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
        attachments: files
      })
    });
  }

  changeTransferMode = transferMode => {
    this.setState({
      otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
        transferMode
      })
    });
  };

  changeTransferReference = event => {
    this.setState({
      otherTransportDoc: Object.assign(this.state.otherTransportDoc, {
        transferReference: event.target.value
      })
    });
  };

  onMailingTypeChange = event => {
    let otherTransportDoc = get(this.state, 'otherTransportDoc', {});
    let mailingType = event.target.value;

    set(otherTransportDoc, 'mailingType', mailingType);

    if (
      ['PAPER_COPY_MAILED_OR_CONTOUR', 'DOCUMENT_NOT_AVAILABLE'].includes(
        mailingType
      )
    ) {
      set(otherTransportDoc, 'attachments', []);
    }

    this.setState({ otherTransportDoc });
  };

  checkDiscrepancy() {
    if (
      isAfter(
        this.state.otherTransportDoc.shipmentDate,
        this.state.otherTransportDoc.lastShipmentDate
      )
    ) {
      return [
        {
          type: 'TRANSPORT_DOCUMENT_OTHER',
          _type: 'LateShipment',
          message:
            'Late shipment: Date of shipment on the bill of lading is past the last date of shipment on the letter of credit.'
        }
      ];
    }

    if (
      get(this.state, 'otherTransportDoc.mailingType') ===
      'DOCUMENT_NOT_AVAILABLE'
    ) {
      return [
        {
          type: 'TRANSPORT_DOCUMENT_OTHER',
          _type: 'attachments',
          message: 'Presentation document missing'
        }
      ];
    }

    return [];
  }

  checkChanges() {
    let revise = false;
    for (let item in this.state.otherTransportDoc) {
      let originalInput = this.state.originalOtherTransportDoc[item];
      let newInput = this.state.otherTransportDoc[item];
      if (newInput && Object.prototype.hasOwnProperty.call(newInput, 'label')) {
        originalInput = originalInput.label;
        newInput = newInput.label;
      }
      if (item === 'attachments') {
        if (typeof newInput[0].file !== 'string') {
          revise = true;
          break;
        }
      } else if (newInput !== originalInput) {
        revise = true;
        break;
      }
    }
    return revise;
  }

  clickSave() {
    const { t } = this.props;
    let missingItems = this.getMissingItems();
    if (!this.state.otherTransportDoc.mailingType) {
      this.props.onError(t('common.error.completeAllRequiredFields'));
      missingItems.push('mailingType');
    }

    if (missingItems.length > 0) {
      this.props.onChange(this.state.otherTransportDoc, false);
      this.props.onError(t('common.error.completeAllRequiredFields'));
    }

    if (
      (this.props.canPartyEditTransferForm ||
        this.state.form === 'draftEdit' ||
        this.state.form === 'edit' ||
        (this.state.form === 'revise' && this.checkChanges())) &&
      !missingItems.length
    ) {
      this.props.onChange(this.state.otherTransportDoc, true);
      this.props.discrepancyChange &&
        this.props.discrepancyChange(this.checkDiscrepancy());
    }
    this.setState({
      missingItems: missingItems
    });
  }

  async saveDraft() {
    const { t } = this.props;
    this.setState({
      loading: true,
      message: null
    });

    let value = {
      ...this.state.otherTransportDoc,
      __name__: 'otherTransportDoc'
    };
    let response = await dpwip.saveDraft('otherTransportDoc', value);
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
  }

  render() {
    const { t } = this.props;
    if (this.props.shouldResetFormTitle) {
      formHeaderService.setTitle(t('common.label.transportDoc'));
      formHeaderService.toggleDraft(!this.props.disabled, {
        onDraftSave: this.saveDraft.bind(this)
      });
    }
    const isBillOfLadingIdMissing =
      this.state.missingItems.includes('billOfLadingID');

    const discrepancies = this.props.discrepancies || [];
    const FORM_COMPONENT = (
      <React.Fragment>
        <div className="lc-form-row">
          <div className="vt-col is-4">
            <div className="lc-form-label">
              <FieldTitleItem>{t('common.label.transportDoc')}</FieldTitleItem>
              {isBillOfLadingIdMissing && <FieldHintIcon type="danger" />}
            </div>
            <TextField>
              {{
                key: 'billOfLadingID',
                element: 'textarea',
                disabled: this.state.disabled || this.state.loading,
                hasError: isBillOfLadingIdMissing,
                value: this.state.otherTransportDoc.billOfLadingID,
                onChange: this.changeBlNo
              }}
            </TextField>
          </div>
          <div data-testid="shipmentDate" className="vt-col is-4">
            <div className="lc-form-label">
              <FieldTitleItem>
                {t(
                  'features.DP.components.OtherTransportDoc.label.dateOfShipment'
                )}
              </FieldTitleItem>
              {this.state.missingItems.includes('shipmentDate') && (
                <FieldHintIcon type="danger" />
              )}
              {discrepancies.find(x => x._type === 'LateShipment') && (
                <FieldTitleItem>
                  <SVG
                    src="/assets/svgs/alert-circled.svg"
                    className="icon ion-alert-circled lc-form-discrepancy"
                    data-tip="Discrepancy found."
                  ></SVG>
                  <ReactTooltip place="right" effect="solid" />
                </FieldTitleItem>
              )}
            </div>
            <DatePicker
              disabled={this.state.disabled || this.state.loading}
              customInput={
                <CustomDatePicker
                  changed={discrepancies.find(x => x._type === 'LateShipment')}
                />
              }
              dateFormat="yy/MM/dd"
              selected={dateStringToLocalDateTime(
                this.state.otherTransportDoc.shipmentDate
              )}
              onChange={date =>
                this.changeShipmentDate(dateTimeToDateString(date))
              }
              className={
                this.state.missingItems.includes('shipmentDate') && 'error'
              }
            ></DatePicker>
          </div>
        </div>
        <div className="lc-form-row">
          <div className="vt-col is-4">
            <div className="lc-form-label">
              {t('common.label.suffix', {
                value: t('common.LcForm.label.portLoading'),
                suffix: t(I18N_KEY_OPTIONAL)
              })}
            </div>
            <Textbox
              data-testid="placeOfLoading"
              type="text"
              className="lc-form-input"
              disabled={this.state.disabled || this.state.loading}
              value={this.state.otherTransportDoc.portLoading}
              onChange={this.changeLoadingPlace}
            />
          </div>
          <div className="vt-col is-4">
            <div className="lc-form-label">
              {t('common.label.suffix', {
                value: t('common.LcForm.label.portDischarge'),
                suffix: t(I18N_KEY_OPTIONAL)
              })}
            </div>
            <Textbox
              data-testid="dischargePlace"
              type="text"
              className="lc-form-input"
              disabled={this.state.disabled || this.state.loading}
              value={this.state.otherTransportDoc.portDischarge}
              onChange={this.changeDischargePlace}
            />
          </div>
        </div>
        <div className="lc-form-row">
          <div className="vt-col is-12">
            <div className="lc-form-label">
              <FieldTitleItem>
                {t('common.label.suffix', {
                  value: t('common.label.uploadDocuments'),
                  suffix: t('common.DP.text.uploadRestrictions')
                })}
              </FieldTitleItem>
              {this.state.missingItems.includes('attachments') && (
                <FieldHintIcon type="danger" />
              )}
            </div>
          </div>
        </div>
        {!this.state.disabled ? (
          <UploadFiles
            attached={this.state.otherTransportDoc.attachments}
            files={this.changeFiles}
            canRemove
            hasError={this.state.missingItems.includes('attachments')}
            accept={MIME_TYPE.pdf}
          />
        ) : (
          <ReviewFiles files={this.state.files} expanded={false} />
        )}
      </React.Fragment>
    );

    return (
      <React.Fragment>
        <DocumentConditions conditions={this.props.description} />

        <form>
          <MailingOptions
            currentChecked={this.state.otherTransportDoc.mailingType}
            disabled={this.props.disabled}
            inputClassName={
              this.state.missingItems.includes('mailingType') ? 'is-error' : ''
            }
            onChange={this.onMailingTypeChange}
            isTransferFormAvailable={this.props.isTransferFormAvailable}
          />
          {[
            DOCUMENT_TRANSFER_TYPES_KEYS.DIGITAL_COPY_FOR_PRESENTATION
          ].includes(get(this.state, 'otherTransportDoc.mailingType')) &&
            FORM_COMPONENT}
          {[
            DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR
          ].includes(get(this.state, 'otherTransportDoc.mailingType')) && (
            <TransferForm
              transferReference={this.state.otherTransportDoc.transferReference}
              transferMode={this.state.otherTransportDoc.transferMode}
              missingItems={this.state.missingItems}
              onModeChange={this.changeTransferMode}
              onReferenceChange={this.changeTransferReference}
              disabled={
                this.props.canPartyEditTransferForm
                  ? !this.props.isTransferFormEditable
                  : this.props.disabled
              }
              loading={this.state.loading}
            />
          )}
        </form>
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
            </div>
          </div>
        )}
      </React.Fragment>
    );
  }
}

export default compose(
  withTranslation('', { withRef: true }),
  autobind
)(OtherTransportDoc);
