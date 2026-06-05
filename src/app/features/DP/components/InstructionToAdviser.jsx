import Textbox from 'Components/Common/Textbox';
import { get, set, merge } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { dpwip, formHeaderService } from 'Services';
import { $expose } from 'Tools';

import FieldHintIcon from '../../../components/Common/FieldHintIcon';

import DPFormBase from './DPFormBase';
import { FieldTitleItem } from './Elements';

// 'Payment to us after receipt of funds from DC Issuing Bank or Requested Confirmation Party under DC',
// 'For negotiation/purchase/prepayment/advance under the DC',
// 'Other instructions'
// 'No instructions or previously provided instructions'

// PAYMENT,
// NEGOTIATION,
// OTHER,
// NONE

export const pattern = {
  'ourInstructions.instruction': {
    optional: false,
    rule: /^PAYMENT|OTHER|NONE$/,
    hints: null
  },
  'proceedsDisposalInstructions.debitAccount': {
    optional: true,
    rule: /^.{0,210}$/,
    hints: null
  },
  'proceedsDisposalInstructions.proceedAccount': {
    optional: true,
    rule: /^.{0,210}$/,
    hints: null
  },
  'proceedsDisposalInstructions.exchangeContract': {
    optional: true,
    rule: /^.{0,210}$/,
    hints: null
  },
  'proceedsDisposalInstructions.others': {
    optional: true,
    rule: /^(.|\n){0,210}$/,
    hints: null
  } // support multi-lines
};

class InstructionToAdviser extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = {
      data: {
        ourInstructions: {
          instruction: null,
          additionalInstructions: []
        },
        proceedsDisposalInstructions: {
          debitAccount: null,
          proceedAccount: null,
          exchangeContract: null,
          others: null
        }
      },
      pattern,
      additionalInstructionsMap: new Map(),
      loading: false,
      message: null,
      missingItems: []
    };

    $expose('exportDCInstructions', this);
  }

  componentDidMount() {
    super.componentDidMount();
    const data = merge(this.state.data, this.props.value);
    const additionalInstructions = get(
      data,
      'ourInstructions.additionalInstructions',
      []
    );
    const additionalInstructionsMap = this.mapifyAdditionalInsturctions(
      additionalInstructions
    );
    this.setState({ additionalInstructionsMap });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    super.UNSAFE_componentWillReceiveProps(nextProps);
    if (nextProps.value) {
      const data = merge(this.state.data, nextProps.value);
      const additionalInstructions = get(
        data,
        'ourInstructions.additionalInstructions',
        []
      );
      const additionalInstructionsMap = this.mapifyAdditionalInsturctions(
        additionalInstructions
      );
      this.setState({ additionalInstructionsMap });
    }
  }

  save = () => {
    const { t } = this.props;
    const { missingItems, pattern } = this.validate();
    this.setState({ missingItems, pattern });

    if (missingItems.length > 0) {
      this.props.onError(t('common.error.completeAllRequiredFields'));
    } else {
      this.props.onChange(this.state.data, true);
    }
  };

  saveDraft = async () => {
    const { t } = this.props;
    this.setState({
      loading: true,
      message: null
    });

    let response = await dpwip.saveDraft(
      'exportDCInstructions',
      this.state.data
    );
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

  onInstructionChange = (path, event) => {
    if (event.target.name === 'ourInstructionsType') {
      let data = this.state.data;
      let additionalInstructionsMap = new Map();
      set(data, 'ourInstructions.instruction', event.target.value);
      set(data, 'ourInstructions.additionalInstructions', []);
      this.setState({ data, additionalInstructionsMap });
    }
  };

  mapifyAdditionalInsturctions = (additionalInstructions = []) => {
    const map = new Map();

    additionalInstructions.forEach(ai => {
      map.set(ai.type, ai);
    });

    return map;
  };

  onAdditionalInstructionsChange = event => {
    const target = event.target;
    const type = get(target, 'dataset.type');
    const content = target.value;
    let data = this.state.data;
    let additionalInstructions = get(
      this.state,
      'data.ourInstructions.additionalInstructions',
      []
    );

    if (target.tagName === 'INPUT' && target.type === 'checkbox') {
      if (target.checked) {
        additionalInstructions.push({ type, content });
      } else {
        additionalInstructions = [];
        this.state.additionalInstructionsMap.forEach(
          (instruction, instrutionType) => {
            if (instrutionType !== type) {
              additionalInstructions.push(instruction);
            }
          }
        );
      }
    } else if (target.tagName === 'TEXTAREA') {
      if (target.value) {
        additionalInstructions.push({ type, content });
      } else {
        additionalInstructions = [];
        this.state.additionalInstructionsMap.forEach(
          (instruction, instrutionType) => {
            if (instrutionType !== type) {
              additionalInstructions.push(instruction);
            }
          }
        );
      }
    }

    const additionalInstructionsMap = this.mapifyAdditionalInsturctions(
      additionalInstructions
    );
    additionalInstructions = Array.from(additionalInstructionsMap).map(
      ([key, value]) => value
    );
    set(data, 'ourInstructions.additionalInstructions', additionalInstructions);

    this.setState({
      data,
      additionalInstructionsMap
    });
  };

  hasAdditionalInstructionsValue = type => {
    return this.state.additionalInstructionsMap.has(type);
  };

  getAdditionalInstructionsContent = type => {
    const instruction = this.state.additionalInstructionsMap.get(type);

    if (instruction) {
      return instruction.content;
    }

    return null;
  };

  renderTooltip = name => {
    let pattern = this.state.pattern[name];

    if (pattern && pattern.hints) {
      return <FieldHintIcon type="danger" />;
    }

    return null;
  };

  render() {
    const { t } = this.props;
    if (this.props.shouldResetFormTitle) {
      formHeaderService.setTitle(t('common.label.coverLetterByBeneficiary'));
      formHeaderService.toggleDraft(!this.props.disabled, {
        onDraftSave: this.saveDraft.bind(this)
      });
    }

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row lc-form-doc-required">
            <div className="vt-col is-12">
              <label className="lc-form-label space-between">
                <FieldTitleItem>
                  {t(
                    'features.DP.components.InstructionToAdviser.label.ourInstructions'
                  )}
                </FieldTitleItem>
                {this.renderTooltip('ourInstructions.instruction')}
              </label>
            </div>
          </div>
          <div
            onChange={this.onInstructionChange.bind(
              this,
              'ourInstructions.instruction'
            )}
          >
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <label htmlFor="instructions_payment" className="vt-checkbox">
                  <input
                    type="radio"
                    name="ourInstructionsType"
                    className={`lc-form-radio ${
                      this.state.missingItems.includes(
                        'ourInstructions.instruction'
                      )
                        ? 'is-error'
                        : ''
                    }`}
                    disabled={this.props.disabled || this.state.loading}
                    checked={
                      get(this.state, 'data.ourInstructions.instruction') ===
                      'PAYMENT'
                    }
                    defaultChecked={
                      get(this.state, 'data.ourInstructions.instruction') ===
                      'PAYMENT'
                    }
                    id="instructions_payment"
                    value="PAYMENT"
                  />
                  <span>
                    {t(
                      'features.DP.components.InstructionToAdviser.text.paymentToUs'
                    )}
                  </span>
                </label>
                {get(this.state, 'data.ourInstructions.instruction') ===
                  'PAYMENT' && (
                  <div className="has-margin-left has-padding">
                    <div className="lc-form-row">
                      <div className="vt-col is-12">
                        <label
                          htmlFor="CHECKING_OF_DOCUMENTS"
                          className="vt-checkbox"
                        >
                          <input
                            type="checkbox"
                            data-parent="PAYMENT"
                            data-type="CHECKING_OF_DOCUMENTS"
                            name="additionalInstructionsType"
                            id="CHECKING_OF_DOCUMENTS"
                            disabled={this.props.disabled || this.state.loading}
                            onChange={this.onAdditionalInstructionsChange}
                            checked={this.getAdditionalInstructionsContent(
                              'CHECKING_OF_DOCUMENTS'
                            )}
                          />
                          <span>
                            {t(
                              'features.DP.components.InstructionToAdviser.text.checkingDocumentsRequired'
                            )}
                          </span>
                        </label>
                      </div>
                    </div>
                    <div className="lc-form-row">
                      <div className="vt-col is-12">
                        <label className="lc-form-label">
                          {t(
                            'features.DP.components.InstructionToAdviser.label.additionalInstructions'
                          )}
                        </label>
                        <Textbox
                          name="additionalInstructionsType"
                          data-parent="PAYMENT"
                          data-type="ADDITIONAL_INSTRUCTIONS"
                          value={this.getAdditionalInstructionsContent(
                            'ADDITIONAL_INSTRUCTIONS'
                          )}
                          onChange={this.onAdditionalInstructionsChange}
                          disabled={this.props.disabled || this.state.loading}
                          className="vt-input"
                        ></Textbox>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <label htmlFor="instructions_other" className="vt-checkbox">
                  <input
                    type="radio"
                    name="ourInstructionsType"
                    className={`lc-form-radio ${
                      this.state.missingItems.includes(
                        'ourInstructions.instruction'
                      )
                        ? 'is-error'
                        : ''
                    }`}
                    disabled={this.props.disabled || this.state.loading}
                    checked={
                      get(this.state, 'data.ourInstructions.instruction') ===
                      'OTHER'
                    }
                    defaultChecked={
                      get(this.state, 'data.ourInstructions.instruction') ===
                      'OTHER'
                    }
                    id="instructions_other"
                    value="OTHER"
                  />
                  <span>
                    {t(
                      'features.DP.components.InstructionToAdviser.label.otherInstructions'
                    )}
                  </span>
                </label>
                {get(this.state, 'data.ourInstructions.instruction') ===
                  'OTHER' && (
                  <div className="has-margin-left has-padding">
                    <div className="lc-form-row">
                      <div className="vt-col is-12">
                        <label className="lc-form-label">
                          {t(
                            'features.DP.components.InstructionToAdviser.label.otherInstructions'
                          )}
                        </label>
                        <Textbox
                          name="additionalInstructionsType"
                          data-parent="OTHER"
                          data-type="ADDITIONAL_INSTRUCTIONS"
                          value={this.getAdditionalInstructionsContent(
                            'ADDITIONAL_INSTRUCTIONS'
                          )}
                          onChange={this.onAdditionalInstructionsChange}
                          disabled={this.props.disabled || this.state.loading}
                          className="vt-input"
                        ></Textbox>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <label htmlFor="instructions_none" className="vt-checkbox">
                  <input
                    type="radio"
                    name="ourInstructionsType"
                    className={`lc-form-radio ${
                      this.state.missingItems.includes(
                        'ourInstructions.instruction'
                      )
                        ? 'is-error'
                        : ''
                    }`}
                    disabled={this.props.disabled || this.state.loading}
                    checked={
                      get(this.state, 'data.ourInstructions.instruction') ===
                      'NONE'
                    }
                    defaultChecked={
                      get(this.state, 'data.ourInstructions.instruction') ===
                      'NONE'
                    }
                    id="instructions_none"
                    value="NONE"
                  />
                  <span>
                    {t(
                      'features.DP.components.InstructionToAdviser.text.noInstructionsProvided'
                    )}
                  </span>
                </label>
              </div>
            </div>
          </div>

          <hr className="has-margin-top" />

          <div className="lc-form-row lc-form-doc-required">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t(
                  'features.DP.components.InstructionToAdviser.label.accountNumberToDebit'
                )}
              </label>
              <Textbox
                type="text"
                className="lc-form-input"
                disabled={this.props.disabled || this.state.loading}
                onChange={this.onDataChange.bind(
                  this,
                  'proceedsDisposalInstructions.debitAccount'
                )}
                value={get(
                  this.state,
                  'data.proceedsDisposalInstructions.debitAccount',
                  ''
                )}
              />
            </div>
          </div>
          <div className="lc-form-row lc-form-doc-required">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t(
                  'features.DP.components.InstructionToAdviser.label.accountNumberToCredit'
                )}
              </label>
              <Textbox
                type="text"
                className="lc-form-input"
                disabled={this.props.disabled || this.state.loading}
                onChange={this.onDataChange.bind(
                  this,
                  'proceedsDisposalInstructions.proceedAccount'
                )}
                value={get(
                  this.state,
                  'data.proceedsDisposalInstructions.proceedAccount',
                  ''
                )}
              />
            </div>
          </div>
          <div className="lc-form-row lc-form-doc-required">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t(
                  'features.DP.components.InstructionToAdviser.label.exchangeContract'
                )}
              </label>
              <Textbox
                type="text"
                className="lc-form-input"
                disabled={this.props.disabled || this.state.loading}
                onChange={this.onDataChange.bind(
                  this,
                  'proceedsDisposalInstructions.exchangeContract'
                )}
                value={get(
                  this.state,
                  'data.proceedsDisposalInstructions.exchangeContract',
                  ''
                )}
              />
            </div>
          </div>
          <div className="lc-form-row lc-form-doc-required">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t(
                  'features.DP.components.InstructionToAdviser.label.otherProceedsDisposal'
                )}
              </label>
              <Textbox
                data-testid="otherProceeds"
                type="text"
                className="lc-form-input"
                disabled={this.props.disabled || this.state.loading}
                onChange={this.onDataChange.bind(
                  this,
                  'proceedsDisposalInstructions.others'
                )}
                value={get(
                  this.state,
                  'data.proceedsDisposalInstructions.others',
                  ''
                )}
              />
            </div>
          </div>

          {this.state.message && (
            <div className="mt-20 has-padding-vertical">
              <div className="vt-col is-12">{this.state.message}</div>
            </div>
          )}

          {!this.props.disabled && (
            <div className="lc-form-footer">
              <div className="vt-col is-12">
                <button
                  data-testid="saveAndNext"
                  className="vt-btn is-primary"
                  type="button"
                  onClick={this.save}
                  disabled={this.state.loading}
                >
                  {t('common.button.saveAndNext')}
                </button>
              </div>
            </div>
          )}
        </form>
      </React.Fragment>
    );
  }
}

InstructionToAdviser.defaultProps = {
  shouldResetFormTitle: true
};

export default withTranslation('', { withRef: true })(InstructionToAdviser);
