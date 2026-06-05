import { get, isEmpty, keyBy, last, merge, set } from 'lodash';
import { definitionsPipe, nameParser } from 'Pipes';
import { BehaviorSubject } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';
import { userService } from 'Services';
import { parseValidatedBy } from 'Tools';

import { httpService } from '../http';
import { Logger } from '../log.service';

export const getParties = async () => {
  const parties = await nameParser.getActiveParties();
  const { contents: permittedIssuingBankOptions, ...bnoCacheStatus } =
    await httpService.getPermittedIssuingBanks();

  let current;
  let bankOptions = [];
  let beneficiaryOptions = [];

  for (const dn in parties) {
    if (parties[dn].isSelf) {
      current = dn;
    }
    if (parties[dn].isBank) {
      bankOptions.push(dn);
    } else {
      beneficiaryOptions.push(dn);
    }
  }

  return {
    current,
    beneficiaryOptions: beneficiaryOptions,
    bankOptions,
    permittedIssuingBankOptions,
    bnoCacheStatus
  };
};

export const getDefinitions = () => {
  return definitionsPipe.getDefinitions();
};

/**
 *The function will return an object which contains all the necessary options for lc form dropdowns
 * @export
 * @returns {any}
 * @author Jacky W
 */
export const prepareLCForm = () => {
  return Promise.all([getParties(), getDefinitions()]).then(
    ([partyObject, definitionObject]) => ({
      ...partyObject,
      ...definitionObject
    })
  );
};

class LcService {
  constructor() {
    this.lcSubject = new BehaviorSubject(null);
    this.lc = this.lcSubject.asObservable().pipe(distinctUntilChanged());

    this.historySubject = new BehaviorSubject(null);
    this.history = this.historySubject
      .asObservable()
      .pipe(distinctUntilChanged());

    this.amendSubject = new BehaviorSubject(null);
    this.amend = this.amendSubject.asObservable().pipe(distinctUntilChanged());
  }

  getAmendment() {
    return this.amendSubject.getValue();
  }

  updateAmendment(obj) {
    let value = this.amendSubject.getValue() || {};
    if (!isEmpty(obj.cumulated)) {
      value.cumulated = merge({}, value.cumulated, obj.cumulated);
      if (obj.cumulated.otherDocumentsRequired) {
        value.cumulated.otherDocumentsRequired =
          obj.cumulated.otherDocumentsRequired;
      }
      if (obj.cumulated.documentsRequired) {
        value.cumulated.documentsRequired = obj.cumulated.documentsRequired;
      }
      if (obj.cumulated.attachments) {
        value.cumulated.attachments = obj.cumulated.attachments;
      }
      if (obj.cumulated.typeCredits) {
        value.cumulated.typeCredits = obj.cumulated.typeCredits;
      }
    }
    if (!isEmpty(obj.current)) {
      value.current = merge({}, value.current, obj.current);
      if (obj.current.otherDocumentsRequired) {
        value.current.otherDocumentsRequired =
          obj.current.otherDocumentsRequired;
      }
      if (obj.current.documentsRequired) {
        value.current.documentsRequired = obj.current.documentsRequired;
      }
      if (obj.current.attachments) {
        value.current.attachments = obj.current.attachments;
      }
      if (obj.current.typeCredits) {
        value.current.typeCredits = obj.current.typeCredits;
      }
    }
    this.amendSubject.next({ ...value });
  }

  commentAmendment(comment) {
    const currentValue = this.amendSubject.getValue();
    const nextValue = currentValue ? { ...currentValue, comment } : { comment };
    this.amendSubject.next(nextValue);
  }

  clearAmendment() {
    this.amendSubject.next(null);
  }

  getCurrentLc() {
    return this.lcSubject.getValue();
  }

  setLc(lc) {
    this.lcSubject.next(lc);
  }

  setHistory(history) {
    this.historySubject.next(history);
  }

  async getLcByAppLinearId(appLinearId, locApp) {
    let lcLinearId = null;
    let lcAppResponse = null;

    if (!locApp) {
      try {
        lcAppResponse = await httpService.getLcApp(appLinearId);
      } catch (e) {
        lcAppResponse = null;
      }
    } else {
      lcAppResponse = locApp;
    }

    if (lcAppResponse) {
      let lcResponse;
      if (
        Array.isArray(lcAppResponse?._data?.locList) &&
        lcAppResponse?._data?.locList?.length > 0
      ) {
        lcLinearId = last(lcAppResponse._data.locList)?.id ?? appLinearId;
        lcResponse = await httpService.getLc(lcLinearId);
      } else {
        lcResponse = await httpService.getLcByAppLinearId(appLinearId);
      }

      if (lcAppResponse.drafts) {
        set(lcResponse, 'drafts', lcAppResponse.drafts);
      }

      return lcResponse;
    } else {
      return await httpService.getLcByAppLinearId(appLinearId);
    }
  }
  async getLocAppHistoryWithConfirmation(locAppLinearId, locLinearId) {
    try {
      const locAppHistory = await httpService.getLcHistory(locAppLinearId);

      if (!locLinearId) {
        return locAppHistory;
      }

      const locHistory = await httpService.getLcHistoryByLcLinearId(
        locLinearId
      );
      const locHistoryByTimestamp = keyBy(locHistory, h =>
        get(h, '_data.facts.lastChangedTime')
      );
      locAppHistory.forEach(h =>
        set(
          h,
          '_data.confirmation',
          get(
            locHistoryByTimestamp[get(h, '_data.facts.lastChangedTime')],
            '_data.confirmation'
          )
        )
      );

      return locAppHistory;
    } catch (e) {
      Logger.error(e);
    }
  }

  getLCAndDocuments(linearId) {
    return this.getLcByAppLinearId(linearId)
      .then(lcResponse => {
        let promiseList = [Promise.resolve(lcResponse)];

        if (
          lcResponse._data.props.documentsRequired.findIndex(
            x => x.documentType === 'TRANSPORT_DOCUMENT_BOLERO'
          ) !== -1
        ) {
          const beneficiary = get(
            lcResponse,
            '_data.props.parties.beneficiary'
          );
          promiseList.push(
            httpService
              .getBoleroRID(beneficiary)
              .catch(e => Promise.resolve(null))
          );
        } else {
          promiseList.push(Promise.resolve(null));
        }

        return Promise.all(promiseList);
      })
      .then(([lcResponse, bblHolder]) => {
        return Promise.resolve({
          lc: lcResponse,
          bblHolder: bblHolder,
          requiredDocument: lcResponse._data.props.documentsRequired || []
        });
      })
      .then(documents => {
        return Promise.resolve(documents);
      })
      .catch(err => {
        return Promise.reject(err);
      });
  }

  async wrapLCAndDocuments(loc) {
    const beneficiary = get(loc, '_data.props.parties.beneficiary');
    const bblHolder = await httpService
      .getBoleroRID(beneficiary)
      .catch(e => null);
    const documentsRequired = get(loc, '_data.props.documentsRequired', []);

    return {
      lc: loc,
      bblHolder,
      documentsRequired
    };
  }

  canDraftAction(validatedBy) {
    const status = parseValidatedBy(validatedBy);

    switch (status) {
      case '000':
        return userService.maker;
      case '100':
        return userService.checker;
      case '111':
      case '110':
        return userService.approver;
      default:
        return true;
    }
  }

  getDraftFormName(validatedBy) {
    const maker = get(validatedBy, 'maker');
    const checker = get(validatedBy, 'checker');
    const approvers = get(validatedBy, 'approvers', []);
    const involvedRolesSet = new Set([maker, checker].concat(approvers));
    const canActOnDraft = this.canDraftAction(validatedBy);

    if (!canActOnDraft || involvedRolesSet.has(userService.scopedId)) {
      return 'draftView';
    }

    if (!maker && !checker) {
      if (['applicant'].includes(userService.currentRole)) {
        return 'draftEdit';
      } else {
        return userService.currentRole + 'DraftEdit';
      }
    }
    if (maker && !checker) {
      return 'draftVerify';
    }
    if (maker && checker) {
      return 'draftApprove';
    }
  }
}

export const lcService = new LcService();
