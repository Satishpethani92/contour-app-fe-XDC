import { userService } from 'src/app/services/user.service';
import { objectKeys } from 'src/appv2/utils/object';
import {
  DataWrapper,
  DPPartiesOrdering,
  DraftValidator,
  Identity,
  LCPartiesOrdering,
  LOCApplicationState,
  LOCState,
  Parties,
  PartiesPartyMap,
  UserPartyType,
  CheckerStatus,
  ScopeId,
  UserInfo,
  UserRoleInfo,
  UserRolesInfo,
  ExternalParties,
  Nullable,
  IdentityParties
} from 'src/types';
import { ActionObjectType } from 'src/types/applicationApprovalProcess';

export const identityParties = (
  identity: Identity,
  parties?: Parties | { [key: string]: Identity },
  ordering: { [key in UserPartyType]?: number } = LCPartiesOrdering
): UserPartyType[] =>
  (parties &&
    objectKeys(parties)
      .filter(partyKey => {
        const partyIdentity = parties[partyKey];
        if (typeof partyIdentity === 'boolean') {
          return false;
        }
        return Array.isArray(partyIdentity)
          ? partyIdentity.includes(identity)
          : partyIdentity === identity;
      })
      .map(partyKey => PartiesPartyMap[partyKey])
      .sort((p1, p2) => {
        const p1Order = ordering[p1];
        const p2Order = ordering[p2];
        return p1Order && p2Order ? p1Order - p2Order : 0;
      })) ??
  [];

export const identityDPParties = (
  identity: Identity,
  parties: { [key: string]: Identity }
): UserPartyType[] => identityParties(identity, parties, DPPartiesOrdering);

export const getLocAppWithOriginalLcResponse = (
  locApp: DataWrapper<LOCApplicationState>,
  originalLoc: DataWrapper<LOCState>
) => {
  return {
    ...locApp,
    _data: {
      ...locApp._data,
      lcResponse: {
        ...locApp?._data?.lcResponse,
        advisingBank: originalLoc?._data?.advised?.advisingBank,
        confirmingParty: originalLoc?._data?.advised?.confirmingBank,
        availableWithBank: originalLoc?._data?.advised?.nominatedBank
      }
    }
  };
};

export const getLastScopedIdFromValidatedBy = (
  validatedBy: DraftValidator
): string | null => {
  const { maker, checker, approvers } = validatedBy;
  if (Array.isArray(approvers) && approvers.length > 0) {
    return approvers.slice(-1)[0];
  }
  return checker || maker;
};

export const partyIdentity = (
  party: UserPartyType,
  parties: IdentityParties
): Identity | null => {
  const partiesKey = Object.keys(PartiesPartyMap).find(
    key => PartiesPartyMap[key] === party
  );
  return partiesKey ? parties[partiesKey as keyof IdentityParties] : null;
};

// DEVNOTE: In single LOC context, this method should be sufficient to provides current role.
// Method to derived current identity role based on:
// - User parties in LOC.
// - Available user parties based on either Export or Import.
// Caveat: FE not able to differentiate party when identity with multiples adviser parties.
// Since system do not have another layer of categorization to specify identity party,
// FE only able to set identity to first party, which match BE auto-complete workflow.
// Only first adviser party need to act.
// e.g. If an user with parties [availableWithBank, advisingBank],
// it will always login as availableWithBank.
// But it works well for identity with issuer and adviser parties.
export const currentRoleFromLcParties = (
  identity: Identity,
  lcParties?: Parties | { [key: string]: Identity }
): UserPartyType | null => {
  const userParties = identityParties(identity, lcParties);
  const userAvailableParties = userService.getUserRoles() as UserPartyType[];

  const parties = userAvailableParties.filter(party =>
    userParties.includes(party)
  );

  return parties.length
    ? parties[0]
    : (userService.currentRole as UserPartyType);
};

export const canUserExecuteDraft = (
  scopedId: ScopeId,
  statusObject: CheckerStatus,
  benefactorId?: string
): boolean => {
  if (!statusObject || statusObject.checkResult) {
    return false;
  }
  if (statusObject.checkResult === false) {
    return scopedId === statusObject.createdBy;
  }

  return scopedId !== statusObject.createdBy && scopedId !== benefactorId;
};
const ConvertScopeIdToUserID = (scopeId: string): string => {
  let userId = '';
  if (scopeId.includes('BUILTIN:')) {
    userId = scopeId.replace('BUILTIN:', '');
  } else {
    userId = scopeId;
  }
  return userId;
};

export const canUserExecuteApprovalDraft = (
  scopedId: ScopeId,
  actionObject: ActionObjectType
): boolean => {
  if (!actionObject) {
    return false;
  }
  if (ConvertScopeIdToUserID(scopedId) !== actionObject.createdBy) return true;
  return false;
};

export const userRolesInformation = (
  user: UserInfo,
  allRoles: UserRoleInfo[]
): UserRolesInfo =>
  user.activeRoleIds.reduce(
    (mergedRole: UserRolesInfo, id) => {
      const roleData = allRoles.find(role => role.id === id);
      return roleData
        ? objectKeys(mergedRole).reduce((base, key) => {
            const v1 = base[key];
            const v2 = roleData[key];
            return {
              ...base,
              [key]:
                Array.isArray(v1) && Array.isArray(v2)
                  ? [...v1, ...v2]
                  : v1 || v2
            };
          }, mergedRole)
        : mergedRole;
    },
    {
      active: false,
      authzMatrixEditing: false,
      builtin: false,
      businessAccess: [],
      clientAuthzEditing: false,
      entsAccess: [],
      fxrateEditing: false,
      productAccess: [],
      reportAccess: [],
      roleEditing: false,
      isSuperAdmin: false,
      userEditing: false
    }
  );

export const areExternalPartiesPresent = (
  parties: Nullable<ExternalParties>
): boolean =>
  !!(parties && Object.values(parties).some(party => party !== null));
