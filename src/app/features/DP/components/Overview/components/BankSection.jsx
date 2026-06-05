import { nameParser } from 'Pipes';
import React from 'react';
import { useTranslation } from 'react-i18next';

import Accordion from '../../../../../components/Common/Accordion';

import { BankRow } from './Elements';

const BankSection = ({
  isBankSectionExpanded,
  parties,
  partyAddress,
  issuedLCRef,
  confirmedLCRef,
  availableWithLCRef,
  advisedLCRef
}) => {
  const { t } = useTranslation();
  return (
    <Accordion
      data-testid={'BankSection'}
      header={
        'features.DP.components.Overview.components.BankSelection.label.banks'
      }
      isExpanded={isBankSectionExpanded}
    >
      {parties.issuer && (
        <BankRow
          bankRoleLabel={t('common.label.issuingBank')}
          bankName={nameParser.beautify(parties.issuer)}
          bankAddress={nameParser.beautify(partyAddress.issuer)}
          bankRef={issuedLCRef}
          data-testid={'BankSection_issuingBank'}
        />
      )}
      {parties.confirmingBank && (
        <BankRow
          bankRoleLabel={t('common.label.confirmingBank')}
          bankName={nameParser.beautify(parties.confirmingBank)}
          bankAddress={nameParser.beautify(partyAddress.confirmingBank)}
          bankRef={confirmedLCRef}
          data-testid={'BankSection_confirmingBank'}
        />
      )}
      {parties.availableWithBank && (
        <BankRow
          bankRoleLabel={t('common.label.nominatedBank')}
          bankName={nameParser.beautify(parties.availableWithBank)}
          bankAddress={nameParser.beautify(partyAddress.availableWithBank)}
          bankRef={availableWithLCRef}
          data-testid={'BankSection_availableWithBank'}
        />
      )}
      {parties.advisingBank && (
        <BankRow
          bankRoleLabel={t('common.label.advisingBank')}
          bankName={nameParser.beautify(parties.advisingBank)}
          bankAddress={nameParser.beautify(partyAddress.advisingBank)}
          bankRef={advisedLCRef}
          data-testid={'BankSection_advisingBank'}
        />
      )}
    </Accordion>
  );
};

export default BankSection;
