import { Dictionary, Update } from '@reduxjs/toolkit';
import { InputRestrictions, UserParty, UserPartyType } from 'src/types';
import { entityUpdate } from 'src/store/utils/entities';
import { objectEntries } from 'src/appv2/utils/object';
import { FormFieldMetadata, FormFieldType } from 'src/appv2/components/Form';
import { DocumentCreditForm } from '../redux';
import {
  Banks,
  DocumentDetails,
  IssuerDetails,
  KeyTerms,
  MarkAsIssueBankDetails,
  PartyDetails
} from './static';
import * as Meta from './metadata';

export type PartyDetailsFieldsKey = {
  [key in keyof typeof PartyDetails]: string;
};

const possibleParties = [
  UserParty.applicant,
  UserParty.beneficiary,
  UserParty.issuingBank,
  UserParty.advisingBank,
  UserParty.availableWithBank,
  UserParty.confirmingBank,
  UserParty.prevConfirmingBank,
  UserParty.acceptanceDraweeBank,
  UserParty.negotiationDraweeBank,
  UserParty.mixedPaymentDraweeBank
];

export const getAllStaticFieldMetaData = () =>
  [
    Meta.Banks,
    Meta.KeyTerms,
    Meta.DocumentDetails,
    Meta.ShipmentDetails,
    Meta.SupportDocuments,
    Meta.IssuerDetails,
    Meta.MarkAsIssueBankDetails,
    Meta.MarkAsIssueAmendmentDetails,
    Meta.ConfirmerDetails,
    Meta.NominaterDetails,
    Meta.AdviserDetails,
    Meta.ReasonReturn,
    ...Object.values(Meta.partyDetailsFields(possibleParties))
  ].reduce(
    (seed: FormFieldMetadata[], current) => [
      ...seed,
      ...Object.values(current)
    ],
    []
  );

export const getPartyFieldsKey = (
  party: UserPartyType
): PartyDetailsFieldsKey => ({
  x500: `${party}.${PartyDetails.x500}`,
  externalDisplayName: `${party}.${PartyDetails.externalDisplayName}`,
  legalName: `${party}.${PartyDetails.legalName}`,
  lei: `${party}.${PartyDetails.lei}`,
  swiftbei: `${party}.${PartyDetails.swiftbei}`,
  address: `${party}.${PartyDetails.address}`
});

export const getAlPartyFieldsKey = () =>
  possibleParties.reduce(
    (parties, key) => ({
      ...parties,
      [key]: getPartyFieldsKey(key)
    }),
    {} as Record<UserPartyType, PartyDetailsFieldsKey>
  );

export const getAlPartyAddressKey = () =>
  possibleParties.reduce(
    (parties, key) => ({
      ...parties,
      [`${key}`]: [
        UserParty.acceptanceDraweeBank,
        UserParty.negotiationDraweeBank
      ].includes(key as any)
        ? `field_${key}.address.title`
        : `field_${key}.address`
    }),
    {} as { [x: string]: string }
  );

export const getOtherDocumentsValues = (formdata: DocumentCreditForm) =>
  objectEntries(formdata)
    .filter(([key]) => key.includes(DocumentDetails.otherDocumentsRequired))
    .reduce<DocumentCreditForm>((list, [key, value]) => {
      const [, field, docType] = key.split('.');
      if (!field || !docType) {
        return list;
      }
      return {
        ...list,
        [docType]: {
          ...list[docType],
          [field]: value
        }
      };
    }, {});

export const toggleFieldsRestrictions = (
  fields: Dictionary<FormFieldMetadata>,
  hideToggleValue: boolean
): Update<FormFieldMetadata>[] =>
  objectEntries(fields).reduce((updates, [id, field]) => {
    if (field?.type === FormFieldType.TextArea && field?.config) {
      const config = { ...field.config };

      if (config.maxLength || config.maxLine) {
        config.hideTextAreaFieldRestrictions = hideToggleValue;
      }

      updates.push(entityUpdate(id, { config }));
    }

    return updates;
  }, [] as Update<FormFieldMetadata>[]);

export const isReferAddressToAdditional = (
  address: string | undefined
): boolean => !!address && address.length > InputRestrictions.length105;

/*
Todo: Find a better way to set the default values for the fields, may be by flow wise. 
*/
export const getDefaulBanksRefsAndIssuerDetails = () => ({
  [Banks.issuedLCRef]: '',
  [Banks.advisedLCRef]: '',
  [Banks.confirmedLCRef]: '',
  [Banks.availableWithLCRef]: '',
  [Banks.issuedLCAttachments]: null,
  [Banks.issuedAttachmentDetails]: '',
  [MarkAsIssueBankDetails.files]: null,
  [MarkAsIssueBankDetails.dateAndTimeOfIssuance]: '',
  [MarkAsIssueBankDetails.timezoneOfIssuance]: '',
  [KeyTerms.issueDateAndTime]: '',
  [KeyTerms.issuedTimeZone]: '',
  [DocumentDetails.issuerClause]: '',
  [IssuerDetails.issuerClause]: '',
  [MarkAsIssueBankDetails.issuerClause]: '',
  [DocumentDetails.instructionsToPayingBank]: '',
  [IssuerDetails.instructionsToPayingBank]: ''
});
