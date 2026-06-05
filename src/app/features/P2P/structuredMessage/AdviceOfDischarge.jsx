import Currency from 'Components/Common/Currency';
import { TextField } from 'Components/Common/Field';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import { get } from 'lodash';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import { $expose } from 'Tools';

import i18n from '../../../i18n';
import {
  dateStringToLocalDateTime,
  dateTimeToDateString
} from '../../../wrappers/datefns';
import DPFormBase from '../../DP/components/DPFormBase';

class AdviceOfDischarge extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.initState()
    };

    $expose('adviceOfDischarge', this);
  }

  initState() {
    return {
      data: {
        dateOfAdviceOfPaymentAcceptanceNegotiation: dateTimeToDateString(
          new Date()
        ),
        amountOfUtilisation: '0 USD',
        additionalInformation: ''
      }
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.data !== this.props.data) {
      if (nextProps.data === null) {
        this.setState(this.initState());
      } else {
        this.setState({
          data: nextProps.data
        });
      }
    }
  }

  componentDidMount() {
    if (this.props.data) {
      this.setState({
        data: this.props.data
      });
    }
  }

  onValueChange = (name, value) => {
    this.props.onValueChange({
      ...this.state.data,
      [name]: value
    });
  };

  render() {
    const { t, disabled } = this.props;
    const dateOfAdviceOfPaymentAcceptanceNegotiation = get(
      this.state,
      'data.dateOfAdviceOfPaymentAcceptanceNegotiation'
    );

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row">
            <div
              className="vt-col is-6"
              data-testid="dateOfAdviceOfPaymentAcceptanceNegotiation"
            >
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.AdviceOfDischarge.label.dateOfAdvice'
                )}
              </div>
              <DatePicker
                disabled={disabled}
                customInput={<CustomDatePicker />}
                tabIndex={-1}
                dateFormat="yy/MM/dd"
                selected={dateStringToLocalDateTime(
                  dateOfAdviceOfPaymentAcceptanceNegotiation
                )}
                onChange={date => {
                  this.onValueChange(
                    'dateOfAdviceOfPaymentAcceptanceNegotiation',
                    dateTimeToDateString(date)
                  );
                }}
              ></DatePicker>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.amountOfUtilisation'
                )}
              </div>
              <Currency
                disabled={disabled}
                value={this.state.data.amountOfUtilisation}
                onChange={e =>
                  this.onValueChange('amountOfUtilisation', e.target.value)
                }
              ></Currency>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <TextField>
              {{
                col: 12,
                element: 'textarea',
                key: 'additionalInformation',
                label:
                  'features.P2P.components.structuredMessage.label.senderToReceiverInformation',
                value: get(this.state, 'data.additionalInformation'),
                maxLength: 210,
                disabled,
                onChange: event =>
                  this.onValueChange(
                    'additionalInformation',
                    event.target.value
                  )
              }}
            </TextField>
          </div>
          {/** end of row */}
        </form>
      </React.Fragment>
    );
  }
}

export default withTranslation()(AdviceOfDischarge);

export const validateAdviceOfDischarge = formData => {
  const data = formData || {};
  const {
    recipients = [],
    amountOfUtilisation = data.props ? data.props.amountOfUtilisation : ''
  } = data;
  const errors = [];

  if (recipients.length < 1) {
    errors.push({
      fieldKey: 'recipients',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t('common.label.participants')
      })
    });
  }

  if (!amountOfUtilisation || !amountStringToNumber(amountOfUtilisation)) {
    errors.push({
      fieldKey: 'amountOfUtilisation',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.label.amountOfUtilisation'
        )
      })
    });
  }

  return errors;
};

const amountStringToNumber = string => parseFloat(string.split(' ')[0]);
