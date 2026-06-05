import { objectEntries } from 'src/appv2/utils/object';
import {
  ExternalParty,
  Identity,
  Membership,
  Nullable,
  UserParty
} from 'src/types';
import { getPartyFieldsKey, getAlPartyFieldsKey, NotOnContour } from '../form';
import {
  DocumentCreditForm,
  DocumentCreditFormIdentity,
  DocumentCreditFormOptions,
  DocumentCreditFormParties
} from '../redux';
import {
  anyBankFormIdentity,
  identityToFormIdentity
} from './transformOptions';

export const partyData = (
  partyKey: keyof DocumentCreditFormParties,
  memberships: Membership[],
  identity: Identity | null,
  identityAddress?: string | null | false,
  anybank?: boolean
) => {
  const partyIdentityData = (() => {
    switch (true) {
      case anybank && identity === null:
        return anyBankFormIdentity;
      case identity !== null:
        return identityToFormIdentity(identity!, memberships, anybank);
      default:
        return null;
    }
  })();

  const partyFieldKey = getPartyFieldsKey(partyKey);

  const partyAddress = (() => {
    switch (true) {
      case identityAddress === false:
        return {};
      case typeof identityAddress !== 'undefined':
        return { [partyFieldKey.address]: identityAddress };
      default:
        return { [partyFieldKey.address]: partyIdentityData?.address ?? '' };
    }
  })();

  return {
    [partyFieldKey.x500]: partyIdentityData?.x500 ?? '',
    [partyFieldKey.legalName]: partyIdentityData?.legalName ?? '',
    [partyFieldKey.lei]: partyIdentityData?.lei ?? '',
    [partyFieldKey.swiftbei]: partyIdentityData?.swiftbic ?? '',
    ...partyAddress
  };
};

const externalPartyData = (
  partyKey: keyof DocumentCreditFormParties,
  externalParty: Nullable<ExternalParty>
) => {
  const partyFieldKey = getPartyFieldsKey(partyKey);
  return {
    [partyFieldKey.x500]: NotOnContour,
    [partyFieldKey.externalDisplayName]: externalParty?.legalName ?? '',
    [partyFieldKey.legalName]: externalParty?.legalName ?? '',
    [partyFieldKey.lei]: externalParty?.leiCode ?? '',
    [partyFieldKey.swiftbei]: externalParty?.swiftBicCode ?? '',
    [partyFieldKey.address]: externalParty?.address ?? ''
  };
};

export const withExternalParty = (
  partyKey: keyof DocumentCreditFormParties,
  memberships: Membership[],
  externalParty: Nullable<ExternalParty>,
  identity: Identity | null,
  identityAddress?: string | null | false,
  anybank?: boolean
) => {
  if (externalParty) return externalPartyData(partyKey, externalParty);
  return partyData(partyKey, memberships, identity, identityAddress, anybank);
};

export const formToParties = (
  formdata: DocumentCreditForm,
  options: DocumentCreditFormOptions
): DocumentCreditFormParties => {
  const partyFieldKeys = getAlPartyFieldsKey();
  const partyOptions: Record<
    keyof DocumentCreditFormParties,
    DocumentCreditFormIdentity[]
  > = {
    [UserParty.applicant]: options.applicantOptions,
    [UserParty.beneficiary]: options.beneficiaryOptions,
    [UserParty.issuingBank]: options.issuingBankOptions,
    [UserParty.advisingBank]: options.advisingBankOptions,
    [UserParty.availableWithBank]: options.availableWithBankOptions,
    [UserParty.confirmingBank]: options.confirmingBankOptions,
    [UserParty.prevConfirmingBank]: options.confirmingBankOptions,
    [UserParty.acceptanceDraweeBank]: options.draweeBankOptions,
    [UserParty.negotiationDraweeBank]: options.draweeBankOptions,
    [UserParty.mixedPaymentDraweeBank]: options.draweeBankOptions
  };
  return objectEntries(partyFieldKeys).reduce(
    (parties, [key, value]) => ({
      ...parties,
      [key]: partyOptions[key as keyof DocumentCreditFormParties].find(
        ({ x500 }) => x500 === formdata[value.x500]
      )
    }),
    {} as DocumentCreditFormParties
  );
};
