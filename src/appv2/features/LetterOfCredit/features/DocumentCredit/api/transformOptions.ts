import {
  Definitions,
  DocumentType,
  Identity,
  Membership,
  PartiesMembership
} from 'src/types';
import {
  arrayMergeAndUniqueBy,
  arrayMergeAndUnique
} from 'src/appv2/utils/array';
import {
  membershipAddress,
  membershipDisplayName,
  membershipIdentityByParty,
  membershipIsChildIdentity,
  membershipLegalName,
  membershipLEI,
  membershipPartyIdentity,
  membershipSwiftBIC
} from 'src/appv2/utils/api/membership';
import {
  DocumentCreditFormIdentity,
  DocumentCreditFormOptions
} from '../redux';
import { AnyBank } from '../form';
import { nameParser } from 'src/app/pipes';

export const anyBankFormIdentity: DocumentCreditFormIdentity = {
  x500: AnyBank,
  name: AnyBank,
  lei: '',
  legalName: '',
  swiftbic: '',
  address: '',
  isChild: false
};

export const membershipToFormIdentity = (membership?: Membership) => ({
  x500: membership ? membershipPartyIdentity(membership) : '',
  name: membership ? membershipDisplayName(membership) : '',
  legalName: membership ? membershipLegalName(membership) : '',
  lei: membership ? membershipLEI(membership) : '',
  swiftbic: membership ? membershipSwiftBIC(membership) : '',
  address: membership ? membershipAddress(membership) : '',
  isChild: membership ? membershipIsChildIdentity(membership) : false
});

/** @note BNO Membership is the priority, and fallback to snapshot only for suspended identity.
 * or BNO not available scenarios.
 * https://contour.atlassian.net/browse/VTX-7874
 **/

export const identityToFormIdentity = (
  identity: Identity,
  memberships: Membership[],
  anybank?: boolean
): DocumentCreditFormIdentity => {
  const membership = membershipIdentityByParty(
    (nameParser.getActiveMemberships() as Membership[]) ??
      membershipIdentityByParty(memberships)(identity) ??
      undefined
  )(identity);
  return anybank
    ? { ...membershipToFormIdentity(membership), ...anyBankFormIdentity }
    : membershipToFormIdentity(membership);
};

export const identitiesToFormIdentity = (
  identities: Identity[],
  mapping: Map<Identity, Membership>,
  selectedIdentity?: Identity
): DocumentCreditFormIdentity[] =>
  (selectedIdentity
    ? arrayMergeAndUnique([selectedIdentity], identities)
    : identities
  ).reduce((accu, identity) => {
    const membership = mapping.get(identity);
    return membership ? [...accu, membershipToFormIdentity(membership)] : accu;
  }, [] as DocumentCreditFormIdentity[]);

const partyMembershipAndFormIdentities = (
  formIdentities: DocumentCreditFormIdentity[],
  membership?: Membership | Membership[],
  anyBank?: DocumentCreditFormIdentity
): DocumentCreditFormIdentity[] => {
  const anyBankIdentity = anyBank ? [anyBank] : [];
  if (!membership) {
    return [...anyBankIdentity, ...formIdentities];
  }
  const memberships = Array.isArray(membership) ? membership : [membership];
  return arrayMergeAndUniqueBy(
    [
      ...anyBankIdentity,
      ...memberships.map(member => membershipToFormIdentity(member))
    ],
    formIdentities,
    'x500'
  );
};

export const partiesToOptionsState = (
  options: DocumentCreditFormOptions,
  partiesMembership?: PartiesMembership
): DocumentCreditFormOptions => {
  return {
    ...options,
    applicantOptions: partyMembershipAndFormIdentities(
      options.applicantOptions,
      partiesMembership?.applicant
    ),
    beneficiaryOptions: partyMembershipAndFormIdentities(
      options.beneficiaryOptions,
      partiesMembership?.beneficiary
    ),
    issuingBankOptions: partyMembershipAndFormIdentities(
      options.issuingBankOptions,
      partiesMembership?.issuingBank
    ),
    advisingBankOptions: partyMembershipAndFormIdentities(
      options.advisingBankOptions,
      partiesMembership?.advisingBank
    ),
    availableWithBankOptions: partyMembershipAndFormIdentities(
      options.availableWithBankOptions,
      partiesMembership?.availableWithBank
    ),
    confirmingBankOptions: partyMembershipAndFormIdentities(
      options.confirmingBankOptions,
      partiesMembership?.confirmingBank
    ),
    draweeBankOptions: partyMembershipAndFormIdentities(
      options.draweeBankOptions,
      partiesMembership?.drawees
    )
  };
};

export const responseToOptionsState = (
  current: Identity,
  options: Definitions & {
    bankOptions: Identity[];
    permittedIssuingBankOptions: Identity[];
    beneficiaryOptions: Identity[];
  },
  identityMap: Map<Identity, Membership>
): DocumentCreditFormOptions => {
  const bankFormIdentities = identitiesToFormIdentity(
    options.bankOptions,
    identityMap
  );
  return {
    applicantOptions: identitiesToFormIdentity([current], identityMap),
    beneficiaryOptions: identitiesToFormIdentity(
      options.beneficiaryOptions,
      identityMap
    ),
    issuingBankOptions: identitiesToFormIdentity(
      options.permittedIssuingBankOptions,
      identityMap
    ),
    advisingBankOptions: bankFormIdentities,
    availableWithBankOptions: [anyBankFormIdentity, ...bankFormIdentities],
    confirmingBankOptions: bankFormIdentities,
    draweeBankOptions: bankFormIdentities,
    confirmationOptions: options.confirmationOptions,
    availabilityOptions: options.availabilityTypeOptions,
    applicableRulesOptions: options.applicableRulesOptions,
    partialShipmentOptions: options.partialShipmentOptions,
    transhipmentOptions: options.transhipmentOptions,
    transportDocumentOptions: [
      DocumentType.TRANSPORT_DOCUMENT_BOLERO,
      DocumentType.TRANSPORT_DOCUMENT_CARGOX,
      DocumentType.TRANSPORT_DOCUMENT_ESSDOCS,
      DocumentType.TRANSPORT_DOCUMENT_TRADELENS,
      DocumentType.TRANSPORT_DOCUMENT_WAVEBL,
      DocumentType.OTHER
    ]
  };
};
