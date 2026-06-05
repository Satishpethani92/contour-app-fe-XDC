import Currency from 'Components/Common/Currency';
import { TextField } from 'Components/Common/Field';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import { get, merge, set } from 'lodash';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import { formHeaderService } from 'Services';
import styled from 'styled-components';
import { $expose } from 'Tools';
import Select from 'Wrappers/react-select-v3';

import Textbox from '../../../components/Common/Textbox';
import { defaultPlaceHolder } from '../../../constant/Select';
import i18n from '../../../i18n';
import {
  dateTimeToLocalTimestamp,
  localTimestampToLocalDateTime
} from '../../../wrappers/datefns';

const disposalOfDocumentsOptions = [
  {
    value: 'HOLD',
    label:
      'features.P2P.components.structuredMessage.AdviceOfRefusal.disposalOfDocumentsOptions.option.hold'
  },
  {
    value: 'NOTIFY',
    label:
      'features.P2P.components.structuredMessage.AdviceOfRefusal.disposalOfDocumentsOptions.option.notify'
  },
  {
    value: 'PREVINST',
    label:
      'features.P2P.components.structuredMessage.AdviceOfRefusal.disposalOfDocumentsOptions.option.previnst'
  },
  {
    value: 'RETURN',
    label:
      'features.P2P.components.structuredMessage.AdviceOfRefusal.disposalOfDocumentsOptions.option.return'
  }
];

const StyledForm = styled.form`
  /* space to render dropdown od disposal of documents select */
  padding-bottom: 128px;
`;

class AdviceOfRefusal extends React.Component {
  constructor(props) {
    super(props);
    this.initialFormData = {
      senderTrn: '',
      presentingBankRef: '',
      dateOfUtilisation: null,
      amountOfUtilisation: [0, this.props.defaultCurrency].join(' '),
      chargesClaimed: '',
      totalAmountClaimed: [0, this.props.defaultCurrency].join(' '),
      claimDebitDate: null,
      accountWithBank: '',
      discrepancies: '',
      disposalOfDocuments: {
        code: disposalOfDocumentsOptions[0].value,
        additionalInformation: ''
      }
    };

    $expose('adviceOfRefusal', this);
  }

  componentDidMount() {
    if (!this.props.data) {
      this.props.onValueChange(this.initialFormData);
    }
  }

  onValueChange = (fieldName, value) =>
    this.props.onValueChange(
      merge({}, this.props.data, set({}, fieldName, value))
    );

  onChange = (fieldName, event) =>
    this.onValueChange(fieldName, event.target.value);

  onDateChange = (fieldName, date) =>
    this.onValueChange(fieldName, dateTimeToLocalTimestamp(date));

  onSelectChange = (fieldName, selectObject) =>
    this.onValueChange(fieldName, selectObject);

  render() {
    const { t, disabled, readOnly } = this.props;
    const formData = this.props.data || this.initialFormData;

    formHeaderService.setTitle(
      t('features.P2P.formOptions.dp.option.adviceOfRefusal')
    );

    return (
      <StyledForm>
        <div className="lc-form-row">
          <div className="vt-col is-12">
            <input
              type="text"
              className="lc-form-input"
              disabled
              value={t(
                'features.P2P.components.structuredMessage.AdviceOfRefusal.text.refuseToHonorOrNegotiate'
              )}
              data-testid="refuseToHonorOrNegotiate"
            />
          </div>
        </div>

        {/* ROW 1 */}
        <div className="lc-form-row">
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.AdviceOfRefusal.label.sendersTRN'
              )}
            </div>
            <input
              name="senderTrn"
              type="text"
              maxLength={16}
              className="lc-form-input"
              data-testid="senderTrn"
              value={formData.senderTrn}
              disabled={disabled}
              onChange={this.onChange.bind(this, 'senderTrn')}
            />
          </div>
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.AdviceOfRefusal.label.presentingBanksReference'
              )}
            </div>
            <input
              name="presentingBankRef"
              type="text"
              maxLength={16}
              className="lc-form-input"
              data-testid="presentingBankRef"
              value={formData.presentingBankRef}
              disabled={disabled}
              onChange={this.onChange.bind(this, 'presentingBankRef')}
            />
          </div>
        </div>

        {/* ROW 2 */}
        <div className="lc-form-row">
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.AdviceOfRefusal.label.dateOfUtilisation'
              )}
            </div>
            <DatePicker
              name="dateOfUtilisation"
              data-testid="dateOfUtilisation"
              disabled={disabled}
              customInput={<CustomDatePicker />}
              dateFormat="yy/MM/dd"
              selected={localTimestampToLocalDateTime(
                formData.dateOfUtilisation
              )}
              onChange={this.onDateChange.bind(this, 'dateOfUtilisation')}
            />
          </div>
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.label.amountOfUtilisation'
              )}
            </div>
            <Currency
              name="amountOfUtilisation"
              value={formData.amountOfUtilisation}
              disabled={disabled}
              onChange={this.onChange.bind(this, 'amountOfUtilisation')}
            />
          </div>
        </div>

        {/* ROW 3 */}
        <div className="lc-form-row">
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.AdviceOfRefusal.label.chargesClaimed'
              )}
            </div>
            <Textbox
              name="chargesClaimed"
              type="text"
              maxLength={210}
              className="lc-form-input"
              data-testid="chargesClaimed"
              value={formData.chargesClaimed}
              disabled={disabled}
              onChange={this.onChange.bind(this, 'chargesClaimed')}
            />
          </div>
        </div>

        {/* ROW 4 */}
        <div className="lc-form-row">
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.label.totalAmountClaimed'
              )}
            </div>
            <Currency
              name="totalAmountClaimed"
              value={formData.totalAmountClaimed}
              disabled={disabled}
              onChange={this.onChange.bind(this, 'totalAmountClaimed')}
            />
          </div>
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.AdviceOfRefusal.label.claimDebitDate'
              )}
            </div>
            <DatePicker
              name="claimDebitDate"
              data-testid="claimDebitDate"
              disabled={disabled}
              customInput={<CustomDatePicker />}
              dateFormat="yy/MM/dd"
              selected={localTimestampToLocalDateTime(formData.claimDebitDate)}
              onChange={this.onDateChange.bind(this, 'claimDebitDate')}
            ></DatePicker>
          </div>
        </div>

        {/* ROW 5 */}
        <div className="lc-form-row">
          <div className="vt-col is-6">
            <div className="lc-form-label">
              {t(
                'features.P2P.components.structuredMessage.label.accountWithBank'
              )}
            </div>
            <Textbox
              name="accountWithBank"
              type="text"
              maxLength={175}
              className="lc-form-input"
              data-testid="accountWithBank"
              value={formData.accountWithBank}
              disabled={disabled}
              onChange={this.onChange.bind(this, 'accountWithBank')}
            />
          </div>
        </div>

        {/* ROW 6 */}
        <div className="lc-form-row">
          <TextField>
            {{
              key: 'discrepancies',
              col: 12,
              label:
                'features.P2P.components.structuredMessage.AdviceOfRefusal.label.discrepancies',
              element: 'textarea',
              maxLength: 3500,
              value: formData.discrepancies,
              onChange: this.onChange.bind(this, 'discrepancies'),
              readOnly: readOnly,
              disabled: disabled
            }}
          </TextField>
        </div>

        {/* ROW 7 */}
        <div className="lc-form-row">
          <div className="vt-col is-4" data-testid="disposalOfDocumentsCode">
            <div className="lc-form-label">
              <span>
                {t(
                  'features.P2P.components.structuredMessage.AdviceOfRefusal.label.disposalOfDocuments'
                )}
              </span>
            </div>
            <Select
              name="disposalOfDocuments.code"
              className="lc-form-input"
              disabled={disabled}
              placeholder={defaultPlaceHolder}
              isClearable={false}
              backspaceRemovesValue={false}
              value={formData.disposalOfDocuments.code}
              options={disposalOfDocumentsOptions.map(option => ({
                value: option.value,
                label: t(option.label)
              }))}
              onChange={this.onSelectChange.bind(
                this,
                'disposalOfDocuments.code'
              )}
            ></Select>
          </div>
          <div className="vt-col is-8">
            <div className="lc-form-label">
              <span>&nbsp;</span>
            </div>
            <Textbox
              name="disposalOfDocuments.additionalInformation"
              type="text"
              maxLength={105}
              className="lc-form-input"
              data-testid="disposalOfDocumentsAdditionalInformation"
              disabled={disabled}
              value={formData.disposalOfDocuments.additionalInformation}
              onChange={this.onChange.bind(
                this,
                'disposalOfDocuments.additionalInformation'
              )}
            />
          </div>
        </div>
      </StyledForm>
    );
  }
}

export default withTranslation()(AdviceOfRefusal);

const adviceOfRefusalPattern = {
  senderTrn: { optional: false, rule: /^.{0,16}$/, hints: null },
  presentingBankRef: { optional: false, rule: /^.{0,16}$/, hints: null },
  dateOfUtilisation: { optional: false, rule: /^\d{13}$/, hints: null },
  amountOfUtilisation: {
    optional: false,
    rule: /^\d{1,}(\.\d{1,2})?\s[A-Z]{3}$/,
    hints: null
  },
  chargesClaimed: { optional: true, rule: /^.{0,210}$/, hints: null },
  totalAmountClaimed: {
    optional: true,
    rule: /^\d{1,}(\.\d{1,2})?\s[A-Z]{3}$/,
    hints: null
  },
  claimDebitDate: { optional: true, rule: /^\d{13}$|^$/, hints: null },
  accountWithBank: { optional: true, rule: /^.{0,175}$/, hints: null },
  discrepancies: { optional: false, rule: /^(.|[\r\n]){0,3500}$/, hints: null },
  'disposalOfDocuments.code': {
    optional: false,
    rule: /^\w{4,10}$/,
    hints: null
  },
  'disposalOfDocuments.additionalInformation': {
    optional: true,
    rule: /^.{0,105}$/,
    hints: null
  }
};

const fieldNameToi18nKey = {
  senderTrn:
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.sendersTRN',
  presentingBankRef:
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.presentingBanksReference',
  dateOfUtilisation:
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.dateOfUtilisation',
  amountOfUtilisation:
    'features.P2P.components.structuredMessage.label.amountOfUtilisation',
  chargesClaimed:
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.chargesClaimed',
  totalAmountClaimed:
    'features.P2P.components.structuredMessage.label.totalAmountClaimed',
  claimDebitDate:
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.claimDebitDate',
  accountWithBank:
    'features.P2P.components.structuredMessage.label.accountWithBank',
  discrepancies:
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.discrepancies',
  'disposalOfDocuments.code':
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.disposalOfDocuments',
  'disposalOfDocuments.additionalInformation':
    'features.P2P.components.structuredMessage.AdviceOfRefusal.label.disposalOfDocuments'
};

export const validateAdviceOfRefusal = formData => {
  const errors = [];

  if (formData.recipients.length < 1) {
    errors.push({
      fieldKey: 'recipients',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t('common.label.participants')
      })
    });
  }
  for (let key in adviceOfRefusalPattern) {
    const patternOption = adviceOfRefusalPattern[key];
    let value = get(formData.props, key);
    value = value ? value.toString() : '';
    if (value) {
      if (patternOption.rule.test(value) === false) {
        errors.push({
          fieldKey: key,
          message: i18n.t('common.error.InvalidField', {
            field: i18n.t(fieldNameToi18nKey[key])
          })
        });
      }
    } else {
      if (patternOption.optional === false) {
        errors.push({
          fieldKey: key,
          message: i18n.t('common.error.fieldIsRequired', {
            field: i18n.t(fieldNameToi18nKey[key])
          })
        });
      } else if (patternOption.rule.test(value) === false) {
        errors.push({
          fieldKey: key,
          message: i18n.t('common.error.InvalidField', {
            field: i18n.t(fieldNameToi18nKey[key])
          })
        });
      }
    }
  }

  return errors;
};
