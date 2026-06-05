import Currency from 'Components/Common/Currency';
import Textbox from 'Components/Common/Textbox';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import ReviewFiles from 'Components/LcForm/ReviewFiles';
import UploadFiles from 'Components/LcForm/UploadFiles';
import { get } from 'lodash';
import { invoicePipe, nameParser } from 'Pipes';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import ReactTooltip from 'react-tooltip';
import { dpwip, formHeaderService } from 'Services';
import { $expose, filterNumbersOnly } from 'Tools';

import FieldHintIcon from '../../../components/Common/FieldHintIcon';
import { MIME_TYPE } from '../../../constant/common';
import FeatureToggle from '../../../../appv2/featureToggle';
import {
  dateStringToLocalDateTime,
  dateTimeToDateString
} from '../../../wrappers/datefns';

import DocumentConditions from './DocumentConditions';
import { FieldTitleItem } from './Elements';
import TransferForm from './TransferForm';
import {
  DOCUMENT_TRANSFER_TYPES_KEYS,
  TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS
} from 'src/app/enum';
import autobind from 'src/app/decorators/autobind';

class Invoice extends React.Component {
  constructor(props) {
    super(props);
    this.defaultRequiredFields = !this.props.isInvoiceV2
      ? ['goods', 'amount']
      : [];
    this.state = {
      form: this.props.form,
      itemsRequired: this.defaultRequiredFields,
      originalInvoice: {
        props: [
          {
            goods: this.props.origin
              ? get(this.props.origin, 'goods', '')
              : get(this.props.content, 'goods', '')
          }
        ]
      },
      invoice: {
        beneficiary: get(
          this.props.content,
          'beneficiary',
          get(this.props.origin, 'beneficiary')
        ),
        applicant: get(
          this.props.content,
          'applicant',
          get(this.props.origin, 'applicant')
        ),
        props: invoicePipe.toForm(
          get(this.props.content, 'props', get(this.props.origin, 'props'), [])
        ),
        isInvoiceOptional: this.props.isInvoiceV2 ?? false
      },
      missingItems: [],
      loading: true,
      message: null,
      disabled: this.props.disabled || false
    };
    // To stop defaulting the LC amount as invoice amount
    $expose('invoiceForm', this);
  }

  get isEditModeEnabled() {
    return this.props.canPartyEditTransferForm
      ? this.props.isTransferFormEditable
      : !this.props.disabled;
  }

  componentDidMount() {
    if (
      ['view', 'approve', 'draftVerify', 'draftApprove'].includes(
        this.state.form
      )
    ) {
      this.setState({
        disabled: true,
        loading: false
      });
    } else if (this.state.form === 'revise') {
      this.setState({
        originalInvoice: {
          beneficiary: get(this.props.content, 'beneficiary'),
          applicant: get(this.props.content, 'applicant'),
          props: invoicePipe.toForm(get(this.props.content, 'props', []))
        },
        loading: false
      });
    } else {
      let originalInvoiceObject = get(this.props, 'origin.props[0]') || {};
      let invoiceObject =
        get(this.props, 'content.props[' + this.props.index + ']') || {};
      let invoice = this.state.invoice;

      invoice.props[this.props.index] = {
        ...originalInvoiceObject,
        ...invoiceObject
      };
      this.setState({
        invoice,
        loading: false
      });
    }
    this.setInvoiceCurrency();
  }

  setInvoiceCurrency() {
    let invoice = this.state.invoice;
    let invoiceItem = invoice?.props[this.props.index];
    invoice.currency = invoiceItem?.amount?.split(/\s+/)[1];
    this.setState({ invoice });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.disabled !== this.state.disabled) {
      this.setState({
        disabled: nextProps.disabled
      });
    }
  }

  getMissingItems() {
    let missingItems = [];
    let invoice = this.state.invoice.props[this.props.index];

    this.state.itemsRequired?.forEach(itemName => {
      let itemValue = invoice[itemName];
      if (itemName === 'attachments') {
        if (!itemValue || itemValue.length === 0) {
          missingItems.push(itemName);
        }
      } else if (itemName === 'amount') {
        const amountValues = invoice[itemName]?.split(' ');
        const amountValue = amountValues ? Number(amountValues[0]) : 0;
        if (!amountValue > 0) {
          missingItems.push(itemName);
        }
      } else if (!itemValue) {
        missingItems.push(itemName);
      }
    });

    return missingItems;
  }

  /* CUSTOM EVENT LISTEER */
  onFormCheckboxChange = (fieldName, event) => {
    let value = event.target.value;
    const invoice = this.state.invoice;
    const selectedInvoice = invoice.props[this.props.index];

    if (event.target.checked) {
      // To support < 7.0 DC
      value === DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR &&
        this.setState({
          itemsRequired: [...this.defaultRequiredFields, 'transferMode']
        });
    } else {
      value = DOCUMENT_TRANSFER_TYPES_KEYS.DIGITAL_COPY_FOR_PRESENTATION;
      selectedInvoice[TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS.TRANSFER_MODE] = null;
      selectedInvoice[TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS.TRANSFER_REFERENCE] =
        null;
      this.setState({ itemsRequired: this.defaultRequiredFields });
    }

    selectedInvoice[fieldName] = value;
    this.setState({ ...invoice });
  };

  onFormInputChange = (fieldName, event) => {
    const value = event.target.value;
    const name = fieldName || event.target.name;

    const invoice = this.state.invoice;
    invoice.props[this.props.index][name] = value;
    this.setState({ ...invoice });
  };

  ontransferModeChange = value => {
    const invoice = this.state.invoice;
    const selectedInvoice = invoice.props[this.props.index];
    selectedInvoice[TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS.TRANSFER_MODE] = value;
    this.setState({ ...invoice });
  };

  changeFiles = files => {
    let invoice = this.state.invoice;
    invoice.props[this.props.index]['attachments'] = files;
    invoice.props[this.props.index]['attachmentHash'] = files;
    this.setState({ ...invoice });
  };

  onIssuedDateChange = date => {
    let invoice = this.state.invoice;
    invoice.props[this.props.index]['issuedDate'] = date;
    invoice.props[this.props.index]['invoiceDate'] = date;
    this.setState({ ...invoice });
  };
  /* END OF CHANGE */

  checkChanges = () => {
    let revise = false;
    let index = this.props.index;
    let invoice = this.state.invoice.props[index];
    let originalInvoice = this.state.originalInvoice.props[index];

    for (let item in invoice) {
      let originalInput = originalInvoice[item];
      let newInput = invoice[item];
      if (item === 'attachments' && newInput.length) {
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
  };

  clickSave = () => {
    const { t } = this.props;
    let missingItems = this.getMissingItems();
    if (!missingItems.length) {
      this.props.onChange(this.state.invoice, true);
    } else if (missingItems.length > 0) {
      this.props.onError(t('common.error.completeAllRequiredFields'));
    }

    this.setState({ missingItems });
  };

  clickCreate = () => {
    const { t } = this.props;
    let missingItems = this.getMissingItems();

    if (missingItems.length > 0) {
      this.props.onError(t('common.error.completeAllRequiredFields'));
      this.setState({ missingItems });
      this.props.onChange(this.state.invoice);
      return void 0;
    }

    this.setState(
      state => ({
        invoice: {
          ...state.invoice,
          props: [
            ...state.invoice.props.map(invoiceItem => {
              return invoiceItem;
            }),
            {
              ...invoicePipe.initForm({
                currency: this.state.invoice.currency
              }),
              goods: this.props.origin.props[0].goods
            }
          ]
        }
      }),
      () => {
        this.props.onChange(this.state.invoice);
        this.props.changeInvoiceIndex(this.state.invoice.props.length - 1);
      }
    );
  };

  clickDelete() {
    const { t } = this.props;
    let result = window.confirm(t('common.text.areYouSureToDeleteInvoice'));
    if (result) {
      let index = this.props.index;
      let invoice = Object.assign({}, this.state.invoice);
      invoice.props.splice(index, 1);
      this.props.onChange(invoice);
      this.props.changeInvoiceIndex(index > 0 ? index - 1 : 0);
    }
  }

  async saveDraft() {
    const { t } = this.props;
    this.setState({
      loading: true,
      message: null
    });

    let response = await dpwip.saveDraft('invoice', this.state.invoice);
    let message = null;

    switch (response.type) {
      case 'SUCCESS':
        message = <b className="is-text-success">{t(response.message)}</b>;
        break;
      case 'ERROR':
        message = <b className="is-text-danger">{t(response.message)}</b>;
        break;
    }
    this.props.onChange(this.state.invoice);
    this.setState({
      loading: false,
      message
    });
  }

  render() {
    const { t } = this.props;
    let invoice = Object.assign(
      {
        applicant: this.state.invoice.applicant,
        beneficiary: this.state.invoice.beneficiary
      },
      this.state.invoice.props[this.props.index]
    );

    const discrepancies = this.props.discrepancies || [];
    const mailingType = this.props.isInvoiceV2
      ? DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR
      : DOCUMENT_TRANSFER_TYPES_KEYS.PAPER_COPY_MAILED_OR_CONTOUR;

    const isDigitalDocument =
      invoice.mailingType ===
      DOCUMENT_TRANSFER_TYPES_KEYS.DIGITAL_COPY_FOR_PRESENTATION;

    if (this.props.shouldResetFormTitle) {
      formHeaderService.setTitle(t('common.label.invoice'));
      formHeaderService.toggleDraft(!this.props.disabled, {
        onDraftSave: this.saveDraft.bind(this)
      });
    }

    return (
      <React.Fragment>
        <DocumentConditions conditions={this.props.description} />

        <form>
          <div className="lc-form-row">
            <div className="vt-col is-4">
              <div className="lc-form-label">{t('common.label.applicant')}</div>
              <input
                name="applicant"
                className="lc-form-input"
                type="text"
                defaultValue={nameParser.beautify(invoice.applicant)}
                disabled
              />
            </div>
            <div className="vt-col is-4">
              <div className="lc-form-label">
                {t('common.label.beneficiary')}
              </div>
              <input
                name="beneficiary"
                className="lc-form-input"
                type="text"
                defaultValue={nameParser.beautify(invoice.beneficiary)}
                disabled
              />
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-4">
              <div className="lc-form-label">
                <FieldTitleItem>
                  {t('features.DP.components.Invoice.label.invoiceNo')}
                </FieldTitleItem>
              </div>
              <Textbox
                name="invoiceNo"
                data-testid="invoiceNo"
                className="lc-form-input"
                type="text"
                onChange={this.onFormInputChange.bind(this, 'invoiceNo')}
                value={invoice.invoiceNo}
                disabled={this.state.disabled || this.state.loading}
              />
            </div>
            <div data-testid="issuedDate" className="vt-col is-4">
              <div className="lc-form-label">
                <FieldTitleItem>
                  {t('common.label.optionalIssuedDate')}
                </FieldTitleItem>
              </div>
              <DatePicker
                name="issuedDate"
                disabled={this.state.disabled || this.state.loading}
                customInput={<CustomDatePicker />}
                dateFormat="yy/MM/dd"
                selected={dateStringToLocalDateTime(invoice.issuedDate)}
                onChange={date =>
                  this.onIssuedDateChange(dateTimeToDateString(date))
                }
              ></DatePicker>
            </div>
          </div>

          <div className="mt-20 is-flex-column">
            <strong>
              {t('features.DP.components.Invoice.label.goodDetails')}
            </strong>
            <div className="lc-form-row has-padding-none">
              <div className="vt-col is-4">
                <div className="lc-form-label">
                  <span>
                    {t('features.DP.components.Invoice.label.quantity')}
                  </span>
                </div>
                <Textbox
                  name="weight"
                  data-testid="weight"
                  className="lc-form-input"
                  type="number"
                  onDrop={filterNumbersOnly}
                  onPaste={filterNumbersOnly}
                  onKeyPress={filterNumbersOnly}
                  onChange={this.onFormInputChange.bind(this, 'weight')}
                  value={invoice.weight}
                  disabled={this.state.disabled || this.state.loading}
                />
              </div>
              <div className="vt-col is-4">
                <div className="lc-form-label">
                  <FieldTitleItem>{t('common.label.amount')}</FieldTitleItem>
                  {this.state.missingItems.includes('amount') && (
                    <FieldHintIcon type="danger" />
                  )}
                </div>
                <Currency
                  name="amount"
                  value={invoice.amount}
                  onChange={this.onFormInputChange.bind(this, 'amount')}
                  disabled={{ currency: true, amount: this.state.disabled }}
                  currency={this.state.invoice.currency}
                ></Currency>
              </div>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-8">
              <div className="lc-form-label">
                <FieldTitleItem>
                  {t('features.DP.components.Invoice.label.descriptionOfGoods')}
                </FieldTitleItem>
                {this.state.missingItems.includes('goods') && (
                  <FieldHintIcon type="danger" />
                )}
                {discrepancies.find(x => x._type === 'InconsistentGoods') && (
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
              <Textbox
                name="goods"
                data-testid="goods"
                className={`lc-form-input ${
                  discrepancies.find(x => x._type === 'InconsistentGoods')
                    ? ' is-changed'
                    : ''
                }`}
                onChange={this.onFormInputChange.bind(this, 'goods')}
                value={invoice.goods}
                disabled={this.state.disabled || this.state.loading}
              ></Textbox>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                <FieldTitleItem>
                  {t('common.label.suffix', {
                    value: t(
                      'features.DP.components.Invoice.label.uploadInvoice'
                    ),
                    suffix: t('common.DP.text.uploadRestrictions')
                  })}
                </FieldTitleItem>
                {(this.state.missingItems.includes('attachments') ||
                  discrepancies.find(x => x._type === 'MissingDoc')) && (
                  <FieldHintIcon type="danger" />
                )}
              </div>

              {this.state.disabled === false && invoice.__attachments__ && (
                <ReviewFiles
                  files={invoice.__attachments__}
                  expanded={false}
                  canRemove
                />
              )}
              {this.state.disabled === false && (
                <UploadFiles
                  attached={invoice.attachments}
                  files={this.changeFiles}
                  accept={MIME_TYPE.pdf}
                  canRemove
                />
              )}
              {this.state.disabled === true &&
                invoice.attachments &&
                invoice.attachments.length === 0 && (
                  <div className="lc-form-no-files">
                    {t('common.text.noFileUploaded')}
                  </div>
                )}
              {this.state.disabled === true &&
                invoice.attachments &&
                invoice.attachments.length > 0 && (
                  <ReviewFiles files={invoice.attachments} expanded={false} />
                )}
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-8">
              <label htmlFor="invoice_mailling_type" className="vt-radio">
                <input
                  type="checkbox"
                  name="mailingType"
                  id="invoice_mailling_type"
                  disabled={this.state.disabled || this.state.loading}
                  value={mailingType}
                  onChange={this.onFormCheckboxChange.bind(this, 'mailingType')}
                  defaultChecked={!isDigitalDocument}
                  checked={!isDigitalDocument}
                />
                <span>
                  {t(
                    'components.RequiredDocuments.text.transferredOutsideOfContour'
                  )}
                </span>
              </label>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-12">
              {invoice.mailingType ===
                DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && (
                <TransferForm
                  transferReference={invoice.transferReference}
                  transferMode={invoice.transferMode}
                  missingItems={this.state.missingItems}
                  onModeChange={this.ontransferModeChange}
                  onReferenceChange={this.onFormInputChange.bind(
                    this,
                    TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS.TRANSFER_REFERENCE
                  )}
                  disabled={!this.isEditModeEnabled}
                  loading={this.state.loading}
                />
              )}
            </div>
          </div>
        </form>

        {this.state.message && (
          <div className="mt-20 has-padding-vertical">
            <div className="vt-col is-12">{this.state.message}</div>
          </div>
        )}
        {this.isEditModeEnabled && (
          <div className="lc-form-footer">
            <div className="vt-col is-12">
              <button
                data-testid="saveAndNext"
                className="vt-btn is-primary"
                type="button"
                onClick={this.clickSave}
                disabled={this.state.loading}
              >
                <span>{t('common.button.saveAndNext')}</span>
              </button>
              {FeatureToggle.NEW_INVOICE_BUTTON && !this.props.disabled && (
                <button
                  data-testid="saveAndCreateNewInvoice"
                  className="vt-btn is-primary"
                  type="button"
                  onClick={this.clickCreate}
                  disabled={this.state.loading}
                >
                  <span>{t('common.button.saveAndCreateNewInvoice')}</span>
                </button>
              )}
              {!this.props.disabled &&
                get(this.props, 'content.props.length') &&
                get(this.props, 'content.props.length') > 1 && (
                  <button
                    data-testid="deleteCurrentInvoice"
                    className="vt-btn is-danger"
                    type="button"
                    onClick={this.clickDelete}
                    disabled={this.state.loading}
                  >
                    <span>{t('common.button.deleteInvoice')}</span>
                  </button>
                )}
            </div>
          </div>
        )}
      </React.Fragment>
    );
  }
}

Invoice.defaultProps = {
  shouldResetFormTitle: true
};

export default withTranslation('', { withRef: true })(autobind(Invoice));
