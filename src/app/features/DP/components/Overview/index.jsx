import { get, isEmpty } from 'lodash';
import React from 'react';
import { connect } from 'react-redux';
import { compose } from '@reduxjs/toolkit';
import { withTranslation } from 'react-i18next';
import {
  formHeaderService,
  getParties,
  loadingService,
  prepareLCForm,
  userService,
  browserService
} from 'Services';
import styled, { css } from 'styled-components';
import LcPropsUtils from 'src/appv2/utils/LcPropsUtils';
import { setBNOCacheStatus } from 'src/appv2/modules/app';
import { DocumentSource } from 'src/types/enum';
import { presentationStateLastChangedParty } from 'src/appv2/utils/api/presentationState';

import Accordion from '../../../../components/Common/Accordion';
import Card from '../../../../components/Common/Card';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import { httpService } from '../../../../services';
import DPUtils from '../../../../utils/DPUtils';
import { dateTimeToLocalTimestamp } from '../../../../wrappers/datefns';

import BankSection from './components/BankSection';
import DPAuditLog from './components/DPAuditLog';
import DPButton from './components/DPButton';
import PresentationDetails from './components/PresentationDetails';
import Summary from './components/Summary';

const Wrapper = styled(Card)`
  width: 100%;
  padding: 27px 16px;

  .react-select__control {
    ${props =>
      !props.disabled &&
      css`
        border-color: #858585 !important;
      `}
  }
  input {
    border-color: #858585 !important;
  }
`;

class DPOverview extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedSource:
        get(this.props, 'dp.documentsSource') ?? DocumentSource.CONTOUR,
      selectedPresentToBank: get(this.props, 'dp.presentTo'),
      selectedPresentThroughBank: get(this.props, 'dp.presentThrough'),
      maturityDate: get(this.props, 'dp.maturityDate'),
      presentThroughBankOptions: [],
      amountDrawn: this.getAmountDrawn(),
      presentingBank: this.getPresentingBank(),
      nominatedBank: this.getNominatedBank(),
      nomBankDCRef: this.getNomBankDCRef(),
      presentingBankDCRef: this.getPresentingBankDCRef(),
      presentingBankAddress: this.getPresentingBankAddress(),
      nominatedBankAddress: this.getNominatedBankAddress(),
      bankOptions: [],
      essDocsCustomers: null,

      isDocumentsSourceExpanded: true,
      isPresentationDetailsExpanded: true,
      isBankSectionExpandedisBankSectionExpanded: true,
      isAuditLogExpanded: true,
      isLoading: false
    };
  }

  updateBnoCacheStatus = bnoCacheStatus => {
    this.props.onBnoCacheExpired(bnoCacheStatus);
  };

  async componentDidMount() {
    const lcFormOption = await prepareLCForm();
    let bankOptions = [];
    let presentThroughBankOptions = lcFormOption.bankOptions;

    this.updateBnoCacheStatus(lcFormOption.bnoCacheStatus);

    // copy from old DPOverview
    //TODO to confirm what the "permittedDemandPresentationRecipients" is used for
    if (
      ['', 'revise'].includes(get(this.props, 'dp.form')) ||
      (this.props.userRole === USER_ROLE.beneficiary &&
        this.props.dp?.form === 'draftEdit')
    ) {
      if (
        get(
          this.props,
          'dp.__doc__.lc._data.props.parties.availableWithBank'
        ) !== null
      ) {
        bankOptions = get(
          this.props,
          'dp.__doc__.lc._data.permittedDemandPresentationRecipients',
          []
        );
      } else {
        let parties = await getParties();
        bankOptions = parties.bankOptions;
        this.updateBnoCacheStatus(parties.bnoCacheStatus);
      }
    } else {
      if (get(this.props, 'dp.__doc__.dp._data.permittedRecipients')) {
        bankOptions = get(
          this.props,
          'dp.__doc__.dp._data.permittedRecipients'
        );
      } else {
        let parties = await getParties();
        bankOptions = parties.bankOptions;
        this.updateBnoCacheStatus(parties.bnoCacheStatus);
      }
    }

    if (
      DPUtils.getCurrentRoleFromDP(
        this.props.dp?.__doc__?.dp,
        userService.identity
      ) === USER_ROLE.nominatedBank
    ) {
      const { parties } = this.getLcProps();
      const advised = this.props.dp.latestLc.__doc__.lc._data.advised;
      bankOptions = bankOptions.filter(bank => {
        const dcRoles = LcPropsUtils.getRolesByPartyFromLcParties(
          bank,
          parties
        );
        return dcRoles.some(dcRole => advised?.[dcRole] ?? true);
      });
    }

    this.setState(
      {
        bankOptions,
        presentThroughBankOptions,
        amountDrawn: this.props.value?.amountDrawn,
        selectedPresentToBank: get(this.props, 'dp.presentTo'),
        selectedPresentThroughBank: get(this.props, 'dp.presentThrough')
      },
      () => {
        typeof this.props.onNomBankDCRefChange === 'function' &&
          this.props.onNomBankDCRefChange(this.state.nomBankDCRef);
        typeof this.props.onPresentingDCRefChange === 'function' &&
          this.props.onPresentingDCRefChange(this.state.presentingBankDCRef);
      }
    );
    browserService.scrollToElementId('form-header');
  }

  componentDidUpdate(prevProps) {
    const prevPropsDp = prevProps.dp;
    const currentDp = this.props.dp;
    this.updateStateWithDraft(prevPropsDp, currentDp);
  }

  getLcProps = () => {
    return get(
      this.props,
      'dp.__doc__.dp.data.loc._data.props',
      get(this.props, 'dp.lc')
    );
  };

  getDPDraft = () => this.props.dp?.__doc__?.dp?.drafts?.[0];

  getNominatedBank = () => {
    const { userRole, dp } = this.props;
    if (userRole === USER_ROLE.beneficiary) {
      return (
        get(dp, '__doc__.dp._data.presentTo') ||
        get(dp, '__doc__.dp._data.nominatedBank')
      );
    } else {
      return get(dp, '__doc__.dp._data.nominatedBank');
    }
  };

  getPresentingBank = () => {
    const { userRole, dp } = this.props;
    if (userRole === USER_ROLE.beneficiary) {
      return (
        get(dp, '__doc__.dp._data.presentThrough') ||
        get(dp, '__doc__.dp._data.presentedThrough')
      );
    } else {
      return get(dp, '__doc__.dp._data.presentedThrough');
    }
  };

  getPresentingBankAddress = () => {
    const { dp, value } = this.props;
    const presentingBank = this.getPresentingBank();
    let address = get(
      value,
      'presentingBankAddress',
      get(dp, '__doc__.dp._data.presentedThroughAddress')
    );
    const lcProps = this.getLcProps();

    if (presentingBank === lcProps.parties.availableWithBank) {
      return lcProps.partyAddresses.availableWithBank;
    } else if (presentingBank === lcProps.parties.advisingBank) {
      return lcProps.partyAddresses.advisingBank;
    }
    return address;
  };

  getNominatedBankAddress = () => {
    const { value, dp } = this.props;
    const nominatedBank = this.getNominatedBank();
    let address = get(
      value,
      'nominatedBankAddress',
      get(dp, '__doc__.dp._data.nominatedBankAddress')
    );
    const lcProps = this.getLcProps();

    if (nominatedBank === lcProps.parties.availableWithBank) {
      return lcProps.partyAddresses.availableWithBank;
    } else if (nominatedBank === lcProps.parties.advisingBank) {
      return lcProps.partyAddresses.advisingBank;
    }
    return address;
  };

  getNomBankDCRef = () => {
    const { value, dp } = this.props;
    const valueRef = get(value, 'nomBankLCRef');
    const dataRef = get(dp, '__doc__.dp._data.nomBankLCRef');
    const nominatedBank = this.getNominatedBank();
    const lcProps = this.getLcProps();
    const dpDraft = this.getDPDraft();
    const loc = this.props.dp?.__doc__?.dp?._data?.loc || dpDraft?._data?.loc;

    if (
      nominatedBank === lcProps.parties.availableWithBank &&
      loc._data.advised.nominatedBank
    ) {
      return lcProps?.availableWithLCRef;
    } else if (
      nominatedBank === lcProps.parties.advisingBank &&
      loc._data.advised.advisingBank
    ) {
      return lcProps?.advisedLCRef;
    } else if (
      nominatedBank === lcProps.parties.confirmingBank &&
      loc._data.advised.confirmingBank
    ) {
      return lcProps?.confirmedLCRef;
    } else {
      if (valueRef !== null && valueRef !== undefined) {
        return valueRef;
      } else if (
        dataRef &&
        nominatedBank === get(dp, '__doc__.dp._data.nominatedBank')
      ) {
        return dataRef;
      }
    }

    return null;
  };

  getPresentingBankDCRef = () => {
    const { value, dp } = this.props;
    const valueRef = get(value, 'presentingBankDCRef');
    const dataRef = get(dp, '__doc__.dp._data.presentingBankLCRef');
    const presentingBank = this.getPresentingBank();
    const lcProps = this.getLcProps();
    const dpDraft = this.getDPDraft();
    const loc = this.props.dp?.__doc__?.dp?._data?.loc || dpDraft?._data?.loc;

    if (
      presentingBank === lcProps.parties.availableWithBank &&
      loc._data.advised.nominatedBank
    ) {
      return lcProps?.availableWithLCRef;
    } else if (
      presentingBank === lcProps.parties.advisingBank &&
      loc._data.advised.advisingBank
    ) {
      return lcProps?.advisedLCRef;
    } else if (
      presentingBank === lcProps.parties.confirmingBank &&
      loc._data.advised.confirmingBank
    ) {
      return lcProps?.confirmedLCRef;
    } else {
      if (valueRef !== null && valueRef !== undefined) {
        return valueRef;
      } else if (
        dataRef &&
        presentingBank === get(dp, '__doc__.dp._data.presentedThrough')
      ) {
        return dataRef;
      }
    }

    return null;
  };

  getAmountDrawn = () => {
    let amountDrawn = get(this.props, 'value.amountDrawn');
    let amountOfUtilisation = get(this.props, 'dp.amountOfUtilisation');
    let defaultAmountDrawn = '0' + ' ' + get(this.props, 'dp.defaultCurrency');

    return amountDrawn || amountOfUtilisation || defaultAmountDrawn;
  };

  onPresentThroughBankChange = value => {
    this.setState({ selectedPresentThroughBank: value });
    this.props.onPresentThroughChange(value);
  };

  onPresentToBankChange = (value, shouldSaveImmediately) => {
    this.setState({ selectedPresentToBank: value }, () => {
      if (shouldSaveImmediately) {
        this.props.onPresentToChange(this.state.selectedPresentToBank, false);
      }
    });
  };

  onNomBankDCRefChange = event => {
    this.setState({ nomBankDCRef: event.target.value }, () => {
      this.props.onNomBankDCRefChange(this.state.nomBankDCRef);
    });
  };

  onPresentingBankAddressChange = event => {
    this.setState({ presentingBankAddress: event.target.value }, () => {
      this.props.onPresentingBankAddressChange(
        this.state.presentingBankAddress
      );
    });
  };

  onNominatedBankAddressChange = event => {
    this.setState({ nominatedBankAddress: event.target.value }, () => {
      this.props.onNominatedBankAddressChange(this.state.nominatedBankAddress);
    });
  };

  onPresentingBankDCRefChange = event => {
    this.setState({ presentingBankDCRef: event.target.value }, () => {
      this.props.onPresentingDCRefChange(this.state.presentingBankDCRef);
    });
  };

  onDateChange = value => {
    this.setState({ maturityDate: dateTimeToLocalTimestamp(value) }, () => {
      this.props.onMaturityDateChange(this.state.maturityDate);
    });
  };

  onDrawnAmountChange = event => {
    this.setState({ amountDrawn: event.target.value }, () => {
      this.props.onDrawnAmountChange(this.state.amountDrawn);
    });
  };

  getEssDocsCustomers = async () => {
    if (this.state.essDocsCustomers) {
      return this.state.essDocsCustomers;
    } else {
      this.setState({ isLoading: true });
      const essDocsCustomers = await httpService.listEssDocsCustomers();
      this.setState({
        isLoading: false,
        essDocsCustomers
      });
      return essDocsCustomers;
    }
  };

  save = async () => {
    const { t } = this.props;
    // Don't change the order of calling props callback, because it will affect validation result.
    if (this.state.selectedSource && this.state.selectedPresentToBank) {
      let essDocsCustomers = {},
        hasError = false;
      if (this.state.selectedSource === 'ESSDOCS') {
        loadingService.show();
        try {
          essDocsCustomers = await this.getEssDocsCustomers();
        } catch (e) {
          essDocsCustomers = {};
        }
        loadingService.hide();
      }

      // reset validation result at the same time and assume it's validated
      this.props.onDocumentsSourceChange(this.state.selectedSource);

      if (this.state.selectedSource === 'ESSDOCS') {
        if (
          this.state.selectedPresentToBank &&
          !essDocsCustomers[this.state.selectedPresentToBank]
        ) {
          hasError = true;
          // this will invalidate the form
          this.props.onError(t('common.error.unknownPresentToBank'));
        } else if (
          this.state.selectedPresentThroughBank &&
          !essDocsCustomers[this.state.selectedPresentThroughBank]
        ) {
          hasError = true;
          // this will invalidate the form
          this.props.onError(t('common.error.unknownPresentingBank'));
        }
      }

      this.props.onDrawnAmountChange(this.state.amountDrawn);
      this.props.onPresentThroughChange(this.state.selectedPresentThroughBank);

      // can move to next document if no error
      this.props.onPresentToChange(this.state.selectedPresentToBank, !hasError);
    }
  };

  // TODO: need to reconstruct DP chain or to be provided by BE because the determination of whether confirming bank has involved in DP is difficult
  constructInvolvedBanks = (parties, nominatedBank, presentingBank) => {
    const involvedBanks = [
      {
        name: parties.issuer,
        role: USER_ROLE.issuingBank
      }
    ];

    if (
      parties.confirmingBank &&
      involvedBanks.filter(bank => bank.name === parties.confirmingBank)
        .length === 0
    ) {
      involvedBanks.push({
        name: parties.confirmingBank,
        role: USER_ROLE.confirmingBank
      });
    }
    // DEVNOTE: remove filter of same bank as issuingBank due to multi roles.
    if (nominatedBank) {
      involvedBanks.push({
        name: nominatedBank,
        role: USER_ROLE.nominatedBank
      });
    }

    if (
      presentingBank &&
      involvedBanks.filter(bank => bank.name === presentingBank).length === 0
    ) {
      involvedBanks.push({
        name: presentingBank,
        role: USER_ROLE.presentingBank
      });
    }

    return involvedBanks;
  };

  updateStateWithDraft(prevPropsDp, currentDp) {
    if (prevPropsDp.documentsSource !== currentDp.documentsSource) {
      this.setState({ selectedSource: currentDp.documentsSource });
    }
    if (prevPropsDp.presentTo !== currentDp.presentTo) {
      this.setState({ selectedPresentToBank: currentDp.presentTo });
    }
    if (prevPropsDp.presentThrough !== currentDp.presentThrough) {
      this.setState({ selectedPresentThroughBank: currentDp.presentThrough });
    }
  }

  render() {
    const { disabled, dp, form, userRole, t, isInvoiceV2 } = this.props;
    formHeaderService.setTitle(t('common.label.overview'), false);

    const {
      selectedPresentToBank,
      selectedPresentThroughBank,
      bankOptions,
      presentThroughBankOptions
    } = this.state;
    const {
      maturityDate,
      selectedSource,
      nomBankDCRef,
      presentingBankDCRef,
      presentingBankAddress,
      nominatedBankAddress,
      amountDrawn,
      isBankSectionExpanded,
      isPresentationDetailsExpanded,
      isAuditLogExpanded,
      nominatedBank,
      presentingBank
    } = this.state;

    const lcProps = this.getLcProps();
    const history = [...this.props.history]
      .sort((prev, next) => {
        return get(next, '_data.facts.lastChangedTime') >
          get(prev, '_data.facts.lastChangedTime')
          ? 1
          : -1;
      })
      .filter(trail => trail._data && !trail.drafts);

    const lastChangedBy = presentationStateLastChangedParty(
      get(dp, '__doc__.dp')
    );
    const noticesOfCompleteness = get(
      dp,
      '__doc__.dp._data.noticesOfCompleteness',
      {}
    );
    const confirmingBankDCRef = get(dp, 'lc.confirmedLCRef');

    const involvedBanks = this.constructInvolvedBanks(
      lcProps.parties,
      nominatedBank,
      presentingBank
    );
    const involvedParties = [
      ...involvedBanks,
      {
        name: lcProps.parties.beneficiary,
        role: USER_ROLE.beneficiary
      }
    ];

    if (bankOptions.length === 1 && selectedPresentToBank !== bankOptions[0]) {
      this.onPresentToBankChange(bankOptions[0], true);
    }

    // in some cases, next present to party is confirmed and no need to choose next party.
    if (!selectedPresentToBank) {
      const dpAndOrDraft = get(dp, '__doc__.dp');
      const currentUserRole = DPUtils.getCurrentRoleFromDP(
        dpAndOrDraft,
        userService.identity
      );
      let nextPresentToRole;
      if (
        currentUserRole === USER_ROLE.nominatedBank &&
        !DPUtils.getIdentityByUserRole(dpAndOrDraft, USER_ROLE.confirmingBank)
      ) {
        nextPresentToRole = USER_ROLE.issuingBank;
      } else if (currentUserRole === USER_ROLE.confirmingBank) {
        nextPresentToRole = USER_ROLE.issuingBank;
      }
      if (nextPresentToRole) {
        this.onPresentToBankChange(
          DPUtils.getIdentityByUserRole(dpAndOrDraft, nextPresentToRole),
          true
        );
      }
    }

    const isSaveAndNextDisabled =
      !selectedSource ||
      !selectedPresentToBank ||
      this.state.isLoading ||
      (isInvoiceV2 && isEmpty(amountDrawn?.split(/(\s+)/)[1]));

    return (
      <Wrapper>
        <Accordion
          header={'common.label.summary'}
          isExpanded={true}
          data-testid={'summarySection'}
        >
          <Summary
            maturityDate={maturityDate}
            onDateChange={this.onDateChange}
            onDrawnAmountChange={this.onDrawnAmountChange}
            presentationDate={dp.presentationDate}
            timezoneId={dp?.__doc__?.dp?._data?.timezoneId}
            amountDrawn={amountDrawn}
            isDrawingAmountDisabled={disabled.amountDrawn}
            isInvoiceV2={isInvoiceV2}
            isMaturityDateDisabled={disabled.maturityDate}
            lastChangedBy={lastChangedBy}
            noticesOfCompleteness={noticesOfCompleteness}
            userRole={userRole}
            form={form}
            involvedParties={involvedParties}
            parties={lcProps.parties || {}}
            dpChain={dp?.__doc__?.dp?._data?.dpChain}
            dpCurrency={dp?.defaultCurrency}
          />
        </Accordion>
        <BankSection
          isBankSectionExpanded={isBankSectionExpanded}
          parties={lcProps.parties || {}}
          partyAddress={lcProps.partyAddresses || {}}
          issuedLCRef={lcProps.issuedLCRef}
          confirmedLCRef={lcProps.confirmedLCRef}
          availableWithLCRef={lcProps.availableWithLCRef}
          advisedLCRef={lcProps.advisedLCRef}
        />
        <PresentationDetails
          dp={dp}
          disabled={disabled}
          noticesOfCompleteness={noticesOfCompleteness}
          selectedPresentToBank={selectedPresentToBank}
          selectedPresentThroughBank={selectedPresentThroughBank}
          involvedBanks={involvedBanks}
          parties={lcProps.parties || {}}
          partyAddress={lcProps.partyAddresses || {}}
          bankOptions={bankOptions}
          presentThroughBankOptions={presentThroughBankOptions}
          onPresentThroughBankChange={this.onPresentThroughBankChange}
          onPresentToBankChange={this.onPresentToBankChange}
          nomBankDCRef={nomBankDCRef}
          confirmingBankDCRef={confirmingBankDCRef}
          presentingBankDCRef={presentingBankDCRef}
          onNomBankDCRefChange={this.onNomBankDCRefChange}
          onPresentingBankDCRefChange={this.onPresentingBankDCRefChange}
          presentingBank={presentingBank}
          nominatedBank={nominatedBank}
          nominatedBankAddress={nominatedBankAddress}
          presentingBankAddress={presentingBankAddress}
          onPresentingBankAddressChange={this.onPresentingBankAddressChange}
          onNominatedBankAddressChange={this.onNominatedBankAddressChange}
          form={form}
          history={history}
          isPresentationDetailsExpanded={isPresentationDetailsExpanded}
          contractVersion={this.props.contractVersion}
        />

        <Accordion
          header={'common.label.auditLog'}
          isExpanded={isAuditLogExpanded}
          data-testid={'auditLogSection'}
        >
          <DPAuditLog dpLinearId={this.props.dp?.dpLinearId} />
        </Accordion>

        <DPButton
          userRole={userRole}
          form={form}
          save={this.save}
          disabled={isSaveAndNextDisabled}
        />
      </Wrapper>
    );
  }
}

export default compose(
  withTranslation('', { withRef: true }),
  connect(null, dispatch => ({
    onBnoCacheExpired: cacheStatus => {
      dispatch(setBNOCacheStatus(cacheStatus));
    }
  }))
)(DPOverview);
