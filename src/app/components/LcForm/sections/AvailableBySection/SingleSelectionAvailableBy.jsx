import { compose } from '@reduxjs/toolkit';
import Textbox from 'Components/Common/Textbox';
import { get, isEmpty, merge, set } from 'lodash';
import { nameParser } from 'Pipes';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { classNames } from 'Services';
import { identityMapSelector } from 'src/appv2/modules/identity';
import { $expose } from 'Tools';

import { guessAvailableBy } from '../../../../components/LcForm/utils';
import { defaultPlaceHolder } from '../../../../constant/Select';
import FieldUpdatedIcon from '../../../../features/DCAmendment/Overview/components/FieldUpdatedIcon';
import { TextField } from '../../../Common/Field';
import { FieldHintWrapper } from '../../../Common/FieldHintWrapper';
import Select from '../../../Common/Select';

import { TYPE_CREDIT } from './constants';

class SingleSelectionAvailableBy extends React.PureComponent {
  constructor(props) {
    super(props);
    $expose('singleSelectionAvailableBy', this);
  }

  componentDidUpdate(prevProps) {
    const objectUpdateFollowingPropsChange = {};
    const oldDrawee = get(prevProps, 'content.parties.drawee');
    const newDrawee = get(this.props, 'content.parties.drawee');
    const oldDraweeAddress = get(prevProps, 'content.partyAddresses.drawee');
    const newDraweeAddress = get(this.props, 'content.partyAddresses.drawee');

    if (oldDrawee && oldDrawee !== newDrawee) {
      set(objectUpdateFollowingPropsChange, 'parties.drawee', newDrawee);
    }
    if (oldDraweeAddress && oldDraweeAddress !== newDraweeAddress) {
      set(
        objectUpdateFollowingPropsChange,
        'partyAddresses.drawee',
        newDraweeAddress
      );
    }
    if (!isEmpty(objectUpdateFollowingPropsChange))
      this.onChange(objectUpdateFollowingPropsChange);
  }

  onChange = changedObj => {
    const eventObj = merge({}, this.props.content, changedObj);
    this.props.onChange(eventObj);
  };

  onAvailableByChange = event => {
    const availableBy = event.target.value;
    const update = {
      draftsAt: '',
      deferredPaymentDetails: '',
      parties: {
        drawee: null
      },
      partyAddresses: {
        drawee: null
      },
      draweeSWIFTBIC: null,
      draweeLegalName: null,
      availableBy // TODO: availableBy is not in form, need to handle it separately
    };
    this.onChange(update);
  };

  onTypeCreditChange = typeCredit => {
    const availableBy = guessAvailableBy(
      typeCredit,
      null,
      get(this.props, 'content.deferredPaymentDetails'),
      get(this.props, 'content.draftsAt'),
      get(this.props, 'content.parties.drawee'),
      get(this.props, 'content.partyAddresses.drawee')
    );
    const update = {
      typeCredit,
      draftsAt: null,
      parties: {
        drawee: null
      },
      partyAddresses: {
        drawee: null
      },
      deferredPaymentDetails: null,
      draweeSWIFTBIC: null,
      draweeLegalName: null,
      availableBy
    };

    this.onChange(update);
  };

  handleDraweeChange = drawee => {
    const draweeMetadata =
      this.props.memberMap?.get(drawee)?.membershipMetadata;

    this.onChange({
      parties: { drawee },
      partyAddresses: { drawee: draweeMetadata?.address },
      draweeSWIFTBIC: draweeMetadata?.aliases?.SWIFT_BIC,
      draweeLegalName: draweeMetadata?.legalName
    });
  };

  render() {
    const { t } = this.props;
    const availableBy = guessAvailableBy(
      get(this.props, 'content.typeCredit'),
      get(this.props, 'content.availableBy'),
      get(this.props, 'content.deferredPaymentDetails'),
      get(this.props, 'content.draftsAt'),
      get(this.props, 'content.parties.drawee'),
      get(this.props, 'content.partyAddresses.drawee')
    );
    const drawee = get(this.props, 'content.parties.drawee');
    const draweeAddress = get(this.props, 'content.partyAddresses.drawee');
    const draftsAt = get(this.props, 'content.draftsAt') || '';
    const deferredPaymentDetails =
      get(this.props, 'content.deferredPaymentDetails') || '';
    const typeCredit = get(this.props, 'content.typeCredit');
    const draweeSWIFTBIC = this.props?.content?.draweeSWIFTBIC;

    const deferredPaymentDetailsSelected =
      availableBy == TYPE_CREDIT.DEFERRED_PAYMENT;
    const acceptanceSelected = availableBy == TYPE_CREDIT.ACCEPTANCE;
    const translatedOptions = this.props.availableTypeOptions.map(
      ({ label, value }) => ({ label: t(label), value })
    );

    return (
      <div className="lc-form-group">
        <div className="lc-form-row multiple-select-row">
          <div data-testid="typeCredit" className="vt-col is-6">
            <FieldHintWrapper>
              {(isHintOpen, toggleHint) => (
                <>
                  <label
                    className="lc-form-group-label"
                    data-label="typeCredit"
                  >
                    {t('common.LcForm.label.typeCredit')}
                    {this.props.renderFieldHintIcon('typeCredit')(toggleHint)}
                  </label>
                  <Select
                    className={classNames({
                      'lc-form-input': true,
                      'lc-form-select-changed':
                        (this.props.isFormEditable &&
                          this.props.isFieldModified('typeCredit')) ||
                        this.props.isFieldAmended('typeCredit'),
                      'is-error': this.props.hasFieldError('typeCredit')
                    })}
                    disabled={this.props.disabled}
                    options={translatedOptions}
                    placeholder={t(defaultPlaceHolder)}
                    value={typeCredit}
                    onChange={this.onTypeCreditChange}
                    isClearable={false}
                    backspaceRemovesValue={false}
                  />
                  {isHintOpen &&
                    this.props.renderFieldHintContent('typeCredit')(toggleHint)}
                </>
              )}
            </FieldHintWrapper>
          </div>
          <div className="vt-col is-6">
            <FieldUpdatedIcon />
            <span>
              {t('common.LcForm.text.availableBySectionIsInOlderVersion')}
            </span>
          </div>
        </div>
        {['NEGOTIABLE_CREDIT', 'DEFERRED_PAYMENT'].includes(typeCredit) &&
          (!this.props.disabled || deferredPaymentDetailsSelected) && (
            <div className="lc-form-row multiple-select-row is-flex">
              {['NEGOTIABLE_CREDIT'].includes(typeCredit) && (
                <input
                  type="radio"
                  name="availableBy"
                  id="availableByDeferredPayment"
                  value="DEFERRED_PAYMENT"
                  disabled={
                    !this.props.isFormCreatable && !this.props.isFormEditable
                  }
                  onChange={this.onAvailableByChange}
                  defaultChecked={deferredPaymentDetailsSelected}
                />
              )}
              <div className="vt-col">
                <FieldHintWrapper>
                  {(isHintOpen, toggleHint) => (
                    <>
                      <label
                        className="lc-form-label"
                        htmlFor="availableByDeferredPayment"
                        data-label="deferredPaymentDetails"
                      >
                        {t('common.LcForm.label.deferredPaymentDetails')}
                        {this.props.renderFieldHintIcon(
                          'deferredPaymentDetails'
                        )(toggleHint)}
                      </label>
                      <Textbox
                        data-testid="deferredPaymentDetails"
                        placeholder={t(
                          'components.LcForm.section.availableBy.placeholder.specifyPaymentDetails'
                        )}
                        className={classNames({
                          'lc-form-input': true,
                          'is-changed':
                            (this.props.isFormEditable &&
                              this.props.isFieldModified(
                                'deferredPaymentDetails'
                              )) ||
                            this.props.isFieldAmended('deferredPaymentDetails'),
                          'is-error': this.props.hasFieldError(
                            'deferredPaymentDetails'
                          )
                        })}
                        disabled={
                          this.props.disabled || !deferredPaymentDetailsSelected
                        }
                        type="text"
                        key={availableBy}
                        value={deferredPaymentDetails}
                        onChange={e =>
                          this.onChange({
                            deferredPaymentDetails: e.target.value,
                            draftsAt: null,
                            drawee: null,
                            draweeAddress: null
                          })
                        }
                        maxLength="1120"
                      />
                      {isHintOpen &&
                        this.props.renderFieldHintContent(
                          'deferredPaymentDetails'
                        )(toggleHint)}
                    </>
                  )}
                </FieldHintWrapper>
              </div>
            </div>
          )}

        {['ACCEPTANCE', 'NEGOTIABLE_CREDIT'].includes(typeCredit) &&
          (!this.props.disabled || acceptanceSelected) && (
            <div className="lc-form-row multiple-select-row is-flex">
              {['NEGOTIABLE_CREDIT'].includes(typeCredit) && (
                <input
                  type="radio"
                  name="availableBy"
                  id="availableByNegotiation"
                  value="ACCEPTANCE"
                  disabled={
                    !this.props.isFormCreatable && !this.props.isFormEditable
                  }
                  onChange={this.onAvailableByChange}
                  defaultChecked={acceptanceSelected}
                />
              )}
              <div className="vt-col is-6">
                <div className="vt-col">
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <label
                          className="lc-form-label"
                          htmlFor="availableBynegotiation"
                          data-label="draftsAt"
                        >
                          {t('common.LcForm.label.draftsAt')}
                          {this.props.renderFieldHintIcon('draftsAt')(
                            toggleHint
                          )}
                        </label>
                        <Textbox
                          data-testid="draftsAt"
                          placeholder={t(
                            'components.LcForm.section.availableBy.placeholder.specifyTenors'
                          )}
                          className={classNames({
                            'lc-form-input': true,
                            'is-changed':
                              (this.props.isFormEditable &&
                                this.props.isFieldModified('draftsAt')) ||
                              this.props.isFieldAmended('draftsAt'),
                            'is-error': this.props.hasFieldError('draftsAt')
                          })}
                          disabled={this.props.disabled || !acceptanceSelected}
                          type="text"
                          key={availableBy}
                          value={draftsAt}
                          onChange={e =>
                            this.onChange({
                              draftsAt: e.target.value,
                              deferredPaymentDetails: null
                            })
                          }
                          maxLength="840"
                        />
                        {isHintOpen &&
                          this.props.renderFieldHintContent('draftsAt')(
                            toggleHint
                          )}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>
                <div className="vt-col mt-10">
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div
                          className="lc-form-label"
                          data-label="parties.drawee"
                        >
                          {t(
                            'components.LcForm.section.availableBy.text.draweeBank'
                          )}
                          {this.props.renderFieldHintIcon('parties.drawee')(
                            toggleHint
                          )}
                        </div>
                        <Select
                          className={classNames({
                            'lc-form-select': true,
                            'lc-form-select-changed':
                              (this.props.isFormEditable &&
                                this.props.isFieldModified('parties.drawee')) ||
                              this.props.isFieldAmended('parties.drawee'),
                            'is-error':
                              this.props.hasFieldError('parties.drawee')
                          })}
                          disabled={this.props.disabled || !acceptanceSelected}
                          options={get(this.props, 'bankOptions', []).map(
                            x => ({
                              value: x,
                              label: nameParser.beautify(x)
                            })
                          )}
                          value={drawee}
                          isClearable={false}
                          backspaceRemovesValue={false}
                          placeholder={t(defaultPlaceHolder)}
                          onChange={this.handleDraweeChange}
                        />
                        {isHintOpen &&
                          this.props.renderFieldHintContent('parties.drawee')(
                            toggleHint
                          )}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>
                {draweeSWIFTBIC && (
                  <div className="mt-10">
                    <TextField>
                      {{
                        key: 'draweeSWIFTBIC',
                        col: 12,
                        label: 'common.LcForm.label.draweeSWIFTBIC',
                        value: draweeSWIFTBIC,
                        disabled: true,
                        renderFieldHintIcon:
                          this.props.renderFieldHintIcon('draweeSWIFTBIC'),
                        renderFieldHintContent:
                          this.props.renderFieldHintContent('draweeSWIFTBIC'),
                        hasChange:
                          (this.props.isFormEditable &&
                            this.props.isFieldModified('draweeSWIFTBIC')) ||
                          this.props.isFieldAmended('draweeSWIFTBIC')
                      }}
                    </TextField>
                  </div>
                )}
                <div className="mt-10">
                  <TextField>
                    {{
                      key: 'draweeLegalName',
                      col: 12,
                      label: 'common.LcForm.label.draweeLegalName',
                      value: this.props?.content?.draweeLegalName,
                      disabled: true,
                      renderFieldHintIcon:
                        this.props.renderFieldHintIcon('draweeLegalName'),
                      renderFieldHintContent:
                        this.props.renderFieldHintContent('draweeLegalName'),
                      hasChange:
                        (this.props.isFormEditable &&
                          this.props.isFieldModified('draweeLegalName')) ||
                        this.props.isFieldAmended('draweeLegalName')
                    }}
                  </TextField>
                </div>
                <div className="vt-col mt-10">
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div
                          className="lc-form-label"
                          data-label="partyAddresses.drawee"
                        >
                          {t(
                            'components.LcForm.section.availableBy.text.draweeBankAddress'
                          )}
                          {this.props.renderFieldHintIcon(
                            'partyAddresses.drawee'
                          )(toggleHint)}
                        </div>
                        <Textbox
                          data-testid="draweeAddress"
                          placeholder={t(
                            'components.LcForm.section.availableBy.placeholder.specifyDraweeBankAddress'
                          )}
                          className={classNames({
                            'lc-form-input': true,
                            'is-changed':
                              (this.props.isFormEditable &&
                                this.props.isFieldModified(
                                  'partyAddresses.drawee'
                                )) ||
                              this.props.isFieldAmended(
                                'partyAddresses.drawee'
                              ),
                            'is-error': this.props.hasFieldError(
                              'partyAddresses.drawee'
                            )
                          })}
                          maxLength="1120"
                          value={draweeAddress || ''}
                          disabled={this.props.disabled || !acceptanceSelected}
                          onChange={e =>
                            this.onChange({
                              partyAddresses: { drawee: e.target.value }
                            })
                          }
                          type="text"
                          key={availableBy}
                        />
                        {isHintOpen &&
                          this.props.renderFieldHintContent(
                            'partyAddresses.drawee'
                          )(toggleHint)}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>
              </div>
            </div>
          )}
      </div>
    );
  }
}

const mapStateToProps = state => ({
  memberMap: identityMapSelector(state)
});

export default compose(
  withTranslation(),
  connect(mapStateToProps)
)(SingleSelectionAvailableBy);
