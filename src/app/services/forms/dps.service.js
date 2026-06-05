import { get } from 'lodash';
import { $expose, parseValidatedBy } from 'Tools';

import { DP_DRAFT_FLOW } from '../../constant/DP';
import { ESS_DOCS_DRAFT_FLOW } from '../../constant/EssDocs';
import { Logger } from '../log.service';
import { userService } from '../user.service';

import { DPService } from './dp.service';

class DPSService {
  constructor() {
    this.map = new Map();
  }

  canDraftAction(validatedBy) {
    const status = parseValidatedBy(validatedBy);

    switch (status) {
      case '100':
        return userService.isChecker();
      case '111':
      case '110':
        return userService.isApprover();
      default:
        return userService.isMaker();
    }
  }

  /**
   * Returns sumed up account among all the DPs
   * @returns TotalAmount
   * @example
   *  interface TotalAmount {
   *      amount: number,
   *      unit: string
   *  }
   */
  getUsedAmountByLcAppLinId(appLinearId) {
    let amount = 0;
    let unit = null;

    this.map.forEach(dpService => {
      let _appLinId = dpService.getLcAppLinId();
      if (_appLinId === appLinearId) {
        let usedAmount = dpService.getUsedAmount();

        if (unit && unit !== usedAmount.unit) {
          Logger.warn('DP contains different currency');
          Logger.log(dpService);
        } else {
          amount += usedAmount.amount;
          unit = usedAmount.unit;
        }
      }
    });

    return {
      amount,
      unit,
      toString: () => {
        return [amount, unit].join(' ');
      }
    };
  }

  getService(linearId) {
    return this.map.get(linearId);
  }

  getOrCreateService(linearId) {
    let service = this.map.get(linearId);
    if (service) {
      return service;
    }

    let newService = new DPService();
    this.map.set(linearId, newService);

    return newService;
  }

  getDpDraftForm(initForm, flow, validatedBy) {
    let form = initForm;
    let isDraftable = this.canDraftAction(validatedBy);
    let draftFlow = {
      applicant: new Set([
        DP_DRAFT_FLOW.APPLICANT_WAIVE_DISCREPANCIES,
        DP_DRAFT_FLOW.APPLICANT_REJECT_DISCREPANCIES,
        ESS_DOCS_DRAFT_FLOW.SURRENDER
      ]),
      beneficiary: new Set([
        DP_DRAFT_FLOW.BENEFICIARY_SUBMIT,
        DP_DRAFT_FLOW.BENEFICIARY_RESUBMIT,
        ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT
      ]),
      issuer: new Set([
        DP_DRAFT_FLOW.ISSUING_BANK_CLOSE,
        DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS,
        DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_PRESENTATION,
        DP_DRAFT_FLOW.ISSUING_BANK_NOTIFY_DISCREPANCIES,
        DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_WAIVER,
        DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE,
        DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC,
        DP_DRAFT_FLOW.BANK_RETURN
      ]),
      adviser: new Set([
        DP_DRAFT_FLOW.BANK_RETURN,
        DP_DRAFT_FLOW.BANK_FORWARD,
        ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT
      ])
    };

    if (
      sessionStorage.getItem('maker') !== 'true' &&
      sessionStorage.getItem('checker') !== 'true' &&
      sessionStorage.getItem('approver') !== 'true'
    ) {
      return 'view';
    }

    switch (userService.userType) {
      case 'applicant':
        if (draftFlow.applicant.has(flow)) {
          if (isDraftable) {
            form = this.getDraftFormName(validatedBy);
          } else {
            form = 'view';
          }
        }
        break;
      case 'beneficiary':
        if (draftFlow.beneficiary.has(flow)) {
          if (isDraftable) {
            form = this.getDraftFormName(validatedBy);
          } else {
            form = 'view';
          }
        }
        break;
      case 'issuer':
        if (draftFlow.issuer.has(flow)) {
          if (isDraftable) {
            form = this.getDraftFormName(validatedBy);
          } else {
            form = 'view';
          }
        }
        break;
      case 'adviser':
        if (draftFlow.adviser.has(flow)) {
          if (isDraftable) {
            form = this.getDraftFormName(validatedBy);
          } else {
            form = 'view';
          }
        }
        break;
      default:
        form = 'view';
    }

    return form;
  }

  getDraftFormName(validatedBy) {
    const status = parseValidatedBy(validatedBy);
    const maker = get(validatedBy, 'maker');
    const checker = get(validatedBy, 'checker');
    const approvers = get(validatedBy, 'approvers', []);
    const involvedRolesSet = new Set([maker, checker].concat(approvers));

    if (involvedRolesSet.has(userService.scopedId)) {
      return 'draftView';
    }

    switch (status) {
      case '000':
      case '112':
        return 'draftEdit';
      case '100':
        return 'draftVerify';
      case '111':
      case '110':
        return 'draftApprove';
      default:
        return 'draftView';
    }
  }
}

const dpsService = new DPSService();
$expose('dpsService', dpsService);

export { dpsService, DPSService };
