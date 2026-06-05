import _ from 'lodash';
import { nameParser } from 'Pipes';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { userService } from 'Services';
import {
  cordaVersionMapSelector,
  identityMapSelector
} from 'src/appv2/modules/identity';
import Accordion from '../../../../../components/Common/Accordion';
import { GridColumn } from '../../../../../components/Grid';
import { DRAFT_STATUS } from '../../../../../constant/Draft';
import {
  defaultOption,
  defaultPlaceHolder
} from '../../../../../constant/Select';
import { USER_ROLE } from '../../../../../../appv2/constant/User';
import DPUtils from '../../../../../utils/DPUtils';
import { BankRow, FieldTitle, StyledGridRow, StyledSelect } from './Elements';
import {
  isPartyCompatibleWithContractVersion,
  isVersionCompatible,
  Feature
} from 'src/appv2/utils/version';
import { draftStatus } from 'src/appv2/utils/api/draft';

const updateDisplayConfig = (config, role, status) => {
  const updatedConfig = {
    ...(role === USER_ROLE.issuingBank
      ? { shouldDisplayIssuingBankRow: status }
      : {}),
    ...(role === USER_ROLE.confirmingBank
      ? { shouldDisplayConfirmingBankRow: status }
      : {}),
    ...(role === USER_ROLE.presentingBank
      ? { shouldDisplayPresentingBankRow: status }
      : {}),
    ...(role === USER_ROLE.nominatedBank
      ? { shouldDisplayNominatedBankRow: status }
      : {})
  };
  return { ...config, ...updatedConfig };
};

/*
    go through history to find our all parties involved in presentation flow
    to find "rejected/return", check if current party = previous two party (Party A -> Party B -> Party A)
    if condition is satisfied, mark previous party as false to indicate it is not involved
*/
const configWhichRowDisplay = (
  history,
  parties,
  involvedBanks,
  nominatedBank,
  form,
  dp
) => {
  let displayConfig = {
    shouldDisplayIssuingBankRow: false,
    shouldDisplayNominatedBankRow: false,
    shouldDisplayConfirmingBankRow: false,
    shouldDisplayPresentingBankRow: false,
    shouldDisplayPresentToBankSelect: false,
    shouldDisplayPresentThroughBankSelect: false
  };
  const dpAndOrDraft = dp?.__doc__?.dp;
  const dpRole =
    DPUtils.getCurrentRoleFromDP(dpAndOrDraft, userService.getIdentity()) ||
    USER_ROLE.beneficiary;

  const roleOrder = {
    beneficiary: 0,
    presentingBank: 1,
    nominatedBank: 2,
    confirmingBank: 3,
    issuingBank: 4
  };
  const involvedRoles = history.map(dpHistory =>
    DPUtils.getNextResponseRoleFromDP(dpHistory)
  );
  for (let i = involvedRoles.length - 1; i >= 0; i -= 1) {
    const currRole = involvedRoles[i];
    const prevRole = involvedRoles[i + 1];
    const currOrder = roleOrder[currRole];
    const prevOrder = roleOrder[prevRole];
    if (currOrder !== null && prevOrder !== null && currOrder < prevOrder) {
      displayConfig = updateDisplayConfig(displayConfig, prevRole, false);
    }
    displayConfig = updateDisplayConfig(displayConfig, currRole, true);
  }

  // handle [maker, checker] action of any party since it has not been in history
  const draft = dp?.draft;
  if (draft) {
    const draftStatusVal = draftStatus(dp);
    const draftThrough = draft?.action?.args?.presentThrough;
    const draftTo = draft?.action?.args?.presentTo;
    const nextParty = draftThrough || draftTo;
    const isNotDraftEdit = draftStatusVal !== DRAFT_STATUS.EDIT;
    if (dpRole === USER_ROLE.beneficiary && isNotDraftEdit) {
      const role = involvedBanks.find(bank => bank.name === nextParty)?.role;
      displayConfig = updateDisplayConfig(displayConfig, role, true);
    } else {
      if (nextParty && isNotDraftEdit) {
        const role = DPUtils.getCurrentRoleFromDP(dpAndOrDraft, nextParty);
        displayConfig = updateDisplayConfig(displayConfig, role, true);
      }
    }
  }
  /*
        display next party if it is sure, currently there are two cases:
        1) display nominated bank on presenting bank and bene
        2) display issuing bank on confirming bank
    */
  const isDpPresentingBank = dpRole === USER_ROLE.presentingBank;
  const isDpNominatedBank = dpRole === USER_ROLE.nominatedBank;
  if (
    displayConfig.shouldDisplayPresentingBankRow &&
    (isDpPresentingBank || dpRole === USER_ROLE.beneficiary)
  ) {
    const presentTo = draft ? draft?.action?.args?.presentTo : nominatedBank;
    const dpRoles = DPUtils.getUserRolesFromDp(dpAndOrDraft, presentTo);
    if (dpRoles.includes(USER_ROLE.nominatedBank)) {
      displayConfig.shouldDisplayNominatedBankRow = true;
    } else if (dpRoles.includes(USER_ROLE.confirmingBank)) {
      displayConfig.shouldDisplayConfirmingBankRow = true;
    } else if (dpRoles.includes(USER_ROLE.issuingBank)) {
      displayConfig.shouldDisplayIssuingBankRow = true;
    }
  } else if (
    displayConfig.shouldDisplayConfirmingBankRow &&
    dpRole === USER_ROLE.confirmingBank
  ) {
    displayConfig.shouldDisplayIssuingBankRow = true;
  }

  // display select (present to) and select (present through) on bene
  // display select (present to) on nominated
  if (
    dpRole === USER_ROLE.beneficiary &&
    ['', 'draftEdit', 'revise'].includes(form)
  ) {
    displayConfig.shouldDisplayPresentToBankSelect = true;
    displayConfig.shouldDisplayPresentThroughBankSelect = true;
  } else if (isDpNominatedBank) {
    // authentic nominated bank
    displayConfig.shouldDisplayPresentToBankSelect =
      form === 'approve' || form === 'draftEdit';
  }

  return displayConfig;
};

const BankSections = ({
  dp,
  disabled,
  presentThroughBankOptions,
  involvedBanks,
  parties,
  partyAddress,
  bankOptions,
  selectedPresentToBank,
  selectedPresentThroughBank,
  onPresentToBankChange,
  onPresentThroughBankChange,
  nomBankDCRef,
  presentingBankDCRef,
  confirmingBankDCRef,
  onNomBankDCRefChange,
  onPresentingBankDCRefChange,
  nominatedBank,
  nominatedBankAddress,
  onNominatedBankAddressChange,
  presentingBank,
  presentingBankAddress,
  onPresentingBankAddressChange,
  form,
  history,
  isPresentationDetailsExpanded,
  contractVersion
}) => {
  const { t } = useTranslation();
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const memberMap = useSelector(identityMapSelector);
  const intendedRecipientOfBeneficiary = _.get(
    dp,
    '__doc__.dp._data.intendedRecipientOfBeneficiary'
  );
  const dpRole =
    DPUtils.getCurrentRoleFromDP(dp?.__doc__?.dp, userService.getIdentity()) ||
    USER_ROLE.beneficiary;

  // VTX-6205: For the contract versions lower than 8.0
  // cannot transact with non default child identities
  // can remove once all the parties are upgraded to 8.0

  const isPartyCompatibleForChildIdentityTxn = party => {
    const identity = memberMap?.get(party);
    if (
      contractVersion &&
      !isVersionCompatible(Feature.MultiIdentity, contractVersion)
    ) {
      return identity?.party === identity?.parentParty;
    }
    return true;
  };

  const getPresentThroughBankOptions = () => {
    const bankOptions = presentThroughBankOptions
      .filter(bank => bank !== selectedPresentToBank)
      .filter(bank => bank !== parties.issuer)
      .filter(bank => bank !== parties.confirmingBank)
      .filter(
        bank =>
          !(bank === parties.advisingBank && bank === parties.availableWithBank)
      )
      .filter(
        bank => _.get(parties, 'nominatedBanks', []).includes(bank) === false
      )
      .filter(bank =>
        isPartyCompatibleWithContractVersion(
          bank,
          contractVersion,
          cordaVersionMap
        )
      )
      .filter(bank => isPartyCompatibleForChildIdentityTxn(bank))
      .map(bank => ({ value: bank, label: nameParser.beautify(bank) }));

    return [defaultOption, ...bankOptions];
  };

  const getPresentToBankOptions = () => {
    let list = bankOptions;

    if (userService.identity === parties.confirmingBank) {
      list = bankOptions
        .filter(bank => bank !== _.get(parties, 'advisingBank'))
        .filter(bank => bank !== _.get(parties, 'availableWithBank'));
    }

    // no default option because this is mandatory, unlike present through
    return list
      .filter(bank => bank !== selectedPresentThroughBank)
      .filter(bank =>
        isPartyCompatibleWithContractVersion(
          bank,
          contractVersion,
          cordaVersionMap
        )
      )
      .filter(bank => isPartyCompatibleForChildIdentityTxn(bank))
      .map(bank => ({
        value: bank,
        label: nameParser.beautify(bank)
      }));
  };

  const presentTo =
    dp?.draft && dpRole === USER_ROLE.beneficiary
      ? dp?.draft?.action?.args?.presentTo
      : nominatedBank;

  const {
    shouldDisplayIssuingBankRow,
    shouldDisplayNominatedBankRow,
    shouldDisplayPresentThroughBankSelect,
    shouldDisplayPresentToBankSelect,
    shouldDisplayPresentingBankRow,
    shouldDisplayConfirmingBankRow
  } = configWhichRowDisplay(
    history,
    parties,
    involvedBanks,
    intendedRecipientOfBeneficiary,
    form,
    dp
  );
  const presentToBankOptions = getPresentToBankOptions();

  return (
    <Accordion
      header={
        'features.DP.components.Overview.components.PresentationDetails.label.presentationDetails'
      }
      isExpanded={isPresentationDetailsExpanded}
      data-testid={'PresentationDetail'}
    >
      {/* presenting bank result in present through select */}
      {/* if bene choose a bank that is not mentioned in DC */}
      {shouldDisplayPresentingBankRow && (
        <BankRow
          bankRoleLabel={t('common.label.presentingBank')}
          bankName={nameParser.beautify(presentingBank)}
          bankAddress={presentingBankAddress}
          onAddressChange={onPresentingBankAddressChange}
          disableAddress={disabled.presentingBankAddress}
          bankRef={presentingBankDCRef}
          onBankRefChange={onPresentingBankDCRefChange}
          disableRef={disabled.presentingBankDCRef}
          data-testid={'PresentationDetail_presentingBank'}
        />
      )}
      {shouldDisplayNominatedBankRow && presentTo && (
        <BankRow
          bankRoleLabel={t('common.label.nominatedBank')}
          bankName={nameParser.beautify(presentTo)}
          bankAddress={nominatedBankAddress}
          onAddressChange={onNominatedBankAddressChange}
          disableAddress={disabled.nominatedBankAddress}
          bankRef={nomBankDCRef}
          onBankRefChange={onNomBankDCRefChange}
          disableRef={disabled.nomBankLCRef}
          data-testid={'PresentationDetail_nominatedBank'}
        />
      )}
      {shouldDisplayConfirmingBankRow && (
        <BankRow
          bankRoleLabel={t('common.label.confirmingBank')}
          bankName={nameParser.beautify(parties.confirmingBank)}
          bankAddress={nameParser.beautify(partyAddress.confirmingBank)}
          bankRef={confirmingBankDCRef}
          data-testid={'PresentationDetail_confirmingBank'}
        />
      )}
      {shouldDisplayIssuingBankRow && (
        <BankRow
          bankRoleLabel={t('common.label.issuingBank')}
          bankName={nameParser.beautify(parties.issuer)}
          bankAddress={nameParser.beautify(partyAddress.issuer)}
          bankRef={dp.lc.issuedLCRef}
          data-testid={'PresentationDetail_issuingBank'}
        />
      )}
      {shouldDisplayPresentToBankSelect && !!bankOptions.length && (
        <StyledGridRow>
          <GridColumn lg={4}>
            <FieldTitle>
              {t(
                'features.DP.components.Overview.components.PresentationDetails.label.presentTo'
              )}
            </FieldTitle>
            <StyledSelect
              data-testid="PresentationDetail_presentTo"
              value={selectedPresentToBank}
              options={presentToBankOptions}
              onChange={value => {
                onPresentToBankChange(
                  value,
                  (dpRole === USER_ROLE.nominatedBank ||
                    dpRole === USER_ROLE.beneficiary) &&
                    (form === 'approve' || form === 'draftEdit')
                );
              }}
              isClearable={false}
              backspaceRemovesValue={false}
              placeholder={t(defaultPlaceHolder)}
            />
          </GridColumn>
        </StyledGridRow>
      )}
      {shouldDisplayPresentThroughBankSelect && (
        <StyledGridRow>
          <GridColumn lg={4}>
            <FieldTitle>
              {t(
                'features.DP.components.Overview.components.PresentationDetails.label.presentThrough'
              )}
            </FieldTitle>
            <StyledSelect
              data-testid="PresentationDetail_presentThrough"
              value={selectedPresentThroughBank}
              options={getPresentThroughBankOptions()}
              onChange={onPresentThroughBankChange}
              isClearable={false}
              backspaceRemovesValue={false}
              placeholder={t(defaultPlaceHolder)}
            />
          </GridColumn>
        </StyledGridRow>
      )}
    </Accordion>
  );
};

BankSections.defaultProps = {
  parties: {},
  bankOptions: []
};

export default BankSections;
