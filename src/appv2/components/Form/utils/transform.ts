import compareVersions from 'compare-versions';
import { TFunction } from 'i18next';
import { DocumentCreditFormParties } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/redux';
import { MemberVersion, UserParty } from 'src/types';

/**
 * Compatibility result whose values match Array.sort function behaviour
 */
export enum CompatibilityResult {
  Lower = 1,
  Same = 0,
  Higher = -1
}

/**
 * Get X.500 names from form party data
 * @param formParty All form parties data
 * @returns List of X.500 names
 */
export const partiesToX500 = (formParty: DocumentCreditFormParties) => {
  return (Object.keys(formParty) as (keyof DocumentCreditFormParties)[]).map(
    k => formParty[k]?.x500
  );
};

export const mapPartiesToRoles = (formParties: DocumentCreditFormParties) => {
  return (Object.keys(formParties) as (keyof DocumentCreditFormParties)[]).map(
    role => [
      formParties[role]?.x500,
      role === UserParty.availableWithBank ? UserParty.nominatedBank : role
    ]
  );
};

/**
 * Get i18n translations for DC roles assigned to parties
 *
 * **Note:** Will convert `creditAvailableWith` to `nominatedBank`
 *
 * @param t Translation function
 * @param partyX500s Party X.500 values
 * @param formParties Form party data
 * @returns Translated roles of parties, undefined if not present
 */
export const partiesToUIStrings = (
  t: TFunction,
  partyX500s: string[],
  formParties: DocumentCreditFormParties
) => {
  const allPartyRoleMap = mapPartiesToRoles(formParties);

  const partyRoles = allPartyRoleMap.filter(([x500]) =>
    partyX500s.includes(x500!)
  );

  return partyRoles.map(([, role]) => t(`common.label.${role}`));
};

/**
 * Check if party version is same as BNO Version if present
 * @param version Candidate version
 * @param contractVersion BNO Contract version
 * @returns Are versions the same, true if one is missing for backwards compatibility
 */
const versionCompatible = (version?: string, contractVersion?: string) => {
  return version && contractVersion
    ? compareVersions(contractVersion, version)
    : 0;
};

export type VersionCompatibilityMap = {
  x500: string | undefined;
  partyVersion: string | undefined;
  /**
   * How this element relates to the reference version
   */
  compatible: CompatibilityResult;
};

/**
 * Map given X.500 names to compatibility
 * @param x500Names X.500 names of parties to validate against BNO contract version
 */
export const mapVersionCompatibility = (
  x500Names: (string | undefined)[],
  cordaVersionMap: Map<string, MemberVersion>,
  referenceVersion: string
): VersionCompatibilityMap[] => {
  return x500Names.map(x500 => {
    const partyVersion = cordaVersionMap.get(x500!)?.cordappVersion;

    if (!x500) {
      return { x500, partyVersion, compatible: CompatibilityResult.Same };
    }

    return {
      x500,
      partyVersion,
      compatible: versionCompatible(partyVersion, referenceVersion)
    };
  });
};
