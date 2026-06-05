import { TextField } from 'Components/Common/Field';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { formHeaderService } from 'Services';
import { $expose } from 'Tools';

import DPFormBase from './DPFormBase';

class NegotiationTerms extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = {
      data: {
        negotiationTerms: ''
      },
      pattern: {
        negotiationTerms: { optional: true, rule: /^.{0,52000}$/, hints: null }
      }
    };

    $expose('negotiationTerms', this);
  }

  save = () => {
    if (
      this.state.data.negotiationTerms &&
      this.state.data.negotiationTerms.length > 0
    ) {
      this.props.onChange(this.state.data, true);
    }
  };

  render() {
    let state = this.state;
    const { t } = this.props;
    formHeaderService.setTitle(
      t('features.DP.components.NegotiationTerms.label.negotiationTerms')
    );

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row">
            <TextField>
              {{
                col: 8,
                label:
                  'features.DP.components.NegotiationTerms.label.negotiationTerms',
                key: 'negotiationTerms',
                id: 'negotiationTerms',
                disabled: this.state.disabled,
                value: this.state.negotiationTerms,
                onChange: this.onDataChange.bind(this, 'negotiationTerms')
              }}
            </TextField>
          </div>
        </form>

        {!state.disabled && (
          <div className="lc-form-footer">
            <div className="vt-col is-12">
              <button
                data-testid="saveAndNext"
                className="vt-btn is-primary"
                type="button"
                onClick={this.save}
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

export default withTranslation()(NegotiationTerms);
