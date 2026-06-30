import { compose } from '@reduxjs/toolkit';
import { get } from 'lodash';

import { DRAFT_STATUS } from '../../app/constant/Draft';
import { userService } from '../../app/services/user.service';
import { CurrentApproverState, DraftValidator, UserRoleInfo } from 'src/types';
import { draftDataLinearId } from './api/draft';

type EndorsementInfo = {
  maker: boolean | string;
  checker: boolean | string;
  approvers: number;
  isNotDraft?: boolean;
};
const countEndorsement = (state: any) => {
  const currentApprovers = state.currentApprovers;
  const linearId = state && draftDataLinearId(state);
  const stepNumber =
    currentApprovers?.dcApproverStep?.stepNumber ||
    (currentApprovers?.amendmentApproverList &&
      currentApprovers?.amendmentApproverList[linearId as string]
        ?.stepNumber) ||
    (currentApprovers?.presentationApproverList &&
      currentApprovers?.presentationApproverList[linearId as string]
        ?.stepNumber);
  if (state) {
    return {
      maker: stepNumber === 1,
      checker: stepNumber > 1,
      approvers: stepNumber > 1
    };
  } else {
    return {
      maker: false,
      checker: false,
      approvers: 0,
      isNotDraft: true
    };
  }
};

const getDraftStatusFromEndorsement = (endorsement: EndorsementInfo) => {
  if (endorsement.isNotDraft) {
    return null;
  }
  if (endorsement.maker) {
    return DRAFT_STATUS.EDIT;
  }
  if (endorsement.checker) {
    return DRAFT_STATUS.VERIFY;
  }
  if (endorsement.approvers) {
    return DRAFT_STATUS.APPROVE;
  }
};

/**
 * get draft status regardless of user's role
 */
const getDraftStatus = compose(getDraftStatusFromEndorsement, countEndorsement);

type User = {
  scopedId: string | null;
  isMaker: boolean;
  isChecker: boolean;
  isApprover: boolean;
};

const normalizeId = (id?: string | null) => (id == null ? null : String(id));

const currentScopedUserId = (user: User) =>
  normalizeId(user.scopedId?.split(':')[1] ?? user.scopedId);

const roleMatches = (listOfRoles: string[] | undefined, roleId: string) =>
  (listOfRoles ?? []).map(normalizeId).includes(normalizeId(roleId));

const userAlreadyApproved = (approvedUsers: string[] | undefined, user: User) =>
  (approvedUsers ?? []).map(normalizeId).includes(currentScopedUserId(user));

const hasDraftAction = (
  currentApprovers: CurrentApproverState,
  currentUser: any,
  id?: string,
  user: User = {
    scopedId: userService.scopedId,
    isMaker: userService.isMaker(),
    isChecker: userService.isChecker(),
    isApprover: userService.isApprover()
  }
) => {
  const maker = get(currentApprovers, 'maker');
  const checker = get(currentApprovers, 'checker');
  const approvers = get(currentApprovers, 'approvers', []);
  const involvedRolesSet = new Set([maker, checker].concat(approvers));

  if (involvedRolesSet.has(user.scopedId as any)) {
    return false; // user who has made decision cannot verify anymore
  }
  const hasPresentationRole =
    currentApprovers.presentationApproverList[id as string] &&
    currentUser.roles?.some((role: UserRoleInfo) => {
      const approvedUsers =
        currentApprovers.presentationApproverList[id as string]?.approvedUsers;
      const listOfRoles =
        currentApprovers.presentationApproverList[id as string]?.listOfRoles;
      const approvedUsersIncludes = userAlreadyApproved(approvedUsers, user);
      const listOfRolesIncludes = roleMatches(listOfRoles, role.id);
      return listOfRolesIncludes && !approvedUsersIncludes;
    });
  const hasAmendmentRole =
    currentApprovers.amendmentApproverList[id as string] &&
    currentUser.roles?.some((role: UserRoleInfo) => {
      const approvedUsers =
        currentApprovers.amendmentApproverList[id as string]?.approvedUsers;
      const listOfRoles =
        currentApprovers.amendmentApproverList[id as string]?.listOfRoles;
      const approvedUsersIncludes = userAlreadyApproved(approvedUsers, user);
      const listOfRolesIncludes = roleMatches(listOfRoles, role.id);
      return listOfRolesIncludes && !approvedUsersIncludes;
    });
  // Print the result for debugging
  const hasDcApproverRole =
    !!currentApprovers?.dcApproverStep &&
    currentUser.roles?.some((role: UserRoleInfo) => {
      const {
        dcApproverStep: { listOfRoles, approvedUsers }
      } = currentApprovers;
      return (
        roleMatches(listOfRoles, role.id) &&
        !userAlreadyApproved(approvedUsers, user)
      );
    });
  return !!(hasPresentationRole || hasAmendmentRole || hasDcApproverRole);
};

const hasP2pDraftAction = (
  currentApprovers: CurrentApproverState,
  currentUser: any,
  id?: string,
  user: User = {
    scopedId: userService.scopedId,
    isMaker: userService.isMaker(),
    isChecker: userService.isChecker(),
    isApprover: userService.isApprover()
  }
) => {
  const maker = get(currentApprovers, 'maker');
  const checker = get(currentApprovers, 'checker');
  const approvers = get(currentApprovers, 'approvers', []);
  const involvedRolesSet = new Set([maker, checker].concat(approvers));

  if (involvedRolesSet.has(user.scopedId as any)) {
    return false; // user who has made decision cannot verify anymore
  }
  const hasPresentationRole =
    currentApprovers?.presentationApproverList !== null &&
    currentUser.roles?.some((role: UserRoleInfo) => {
      const {
        presentationApproverList: { listOfRoles, approvedUsers }
      } = currentApprovers;
      return (
        listOfRoles?.includes(role.id) &&
        !approvedUsers.includes(user.scopedId?.split(':')[1] as string)
      );
    });
  const hasAmendmentRole =
    currentApprovers?.amendmentApproverList !== null &&
    currentUser.roles?.some((role: UserRoleInfo) => {
      const {
        amendmentApproverList: { listOfRoles, approvedUsers }
      } = currentApprovers;
      return (
        listOfRoles?.includes(role.id) &&
        !approvedUsers.includes(user.scopedId?.split(':')[1] as string)
      );
    });
  // Print the result for debugging
  const hasDcApproverRole =
    currentApprovers?.dcApproverStep !== null &&
    currentUser.roles?.some((role: UserRoleInfo) => {
      const {
        dcApproverStep: { listOfRoles, approvedUsers }
      } = currentApprovers;
      return (
        listOfRoles?.includes(role.id) &&
        !approvedUsers.includes(user.scopedId?.split(':')[1] as string)
      );
    });
  return !!(hasPresentationRole || hasAmendmentRole || hasDcApproverRole);
};

/**
 * return draft form status for a particular user
 * @param validatedBy
 * @param user (optional) use userService if not provided
 * @returns {string|unknown}
 */
const getDraftStatusForUser = (validatedBy: DraftValidator, user: User) => {
  console.log('validatedBy', validatedBy, user);
};

/**
 * currentUser: optional, userService is used if not provided.
 */
//TODO: Update types
const getDraftObjFromAndOrDraft = (andOrDraft: any, currentUser: User) => {
  if (get(andOrDraft, 'drafts[0].action')) {
    const draftAction = get(andOrDraft, 'drafts[0].action');
    return {
      id: draftAction.id,
      args: draftAction.args,
      draftFlow: draftAction.flow,
      status: getDraftStatusForUser(draftAction.validatedBy, currentUser),
      comments: draftAction.draftComments,
      nextBusinessAction: draftAction.nextBusinessAction
    };
  } else {
    return {
      id: null,
      args: null,
      draftFlow: null,
      status: null,
      comments: []
    };
  }
};
//TODO: Update types
const getDraftCommentPayload = (comment: string | any[]) => {
  if (comment && comment.length > 0) {
    return { comment };
  }
  return null;
};

const DraftUtils = {
  getDraftStatus,
  getDraftStatusForUser,
  hasDraftAction,
  hasP2pDraftAction,
  getDraftObjFromAndOrDraft,
  getDraftCommentPayload
};

export default DraftUtils;
