/* eslint-disable @typescript-eslint/ban-ts-comment */
import { getType } from 'src/appv2/features/DcList/utils/dcListUtils';
import {
  locStateFirst,
  locStatelastUpdatedTime,
  locStateProperty
} from 'src/appv2/utils/api/locState';
import {
  locAppIssueDate,
  locAppStateLastUpdatedTime,
  locAppStateProperty
} from 'src/appv2/utils/api/locApplicationState';
import {
  locAmendmentId,
  locAmendmentlastUpdatedTime,
  locAmendmentLatest,
  locAmendmentProperty,
  locAmendmentProposeDate,
  locApplyAmendmentMarkAsIssuedDateAndTimezoneId
} from 'src/appv2/utils/api/locAmendmentState';
import {
  presentationSequenceNumber,
  presentationStateDate,
  presentationStateId
} from 'src/appv2/utils/api/presentationState';
import { objectKeys } from 'src/appv2/utils/object';
import {
  DataWrapper,
  DemandPresentationState,
  LOCAmendmentState,
  LOCApplicationAggregated,
  LOCState,
  Nullable,
  StateType
} from 'src/types';
import { LetterOfCreditStateObjectUI } from 'src/appv2/features/LetterOfCredit/redux';
import { OverviewTableUI, OverviewUI } from '../redux';

export const entityToOverviewUI = (
  entity: LOCApplicationAggregated
): OverviewUI => {
  // Return empty state if entity is undefined
  if (!entity) {
    return {
      reference: '',
      applicant: '',
      amount: '',
      expiryDate: ''
    };
  }

  const { locList, locApp, locAmend } = entity;

  const stateObject =
    locApp ?? locStateFirst(locList) ?? locAmendmentLatest(locAmend);

  // Return empty state if no state object found
  if (!stateObject) {
    return {
      reference: '',
      applicant: '',
      amount: '',
      expiryDate: ''
    };
  }

  const properties = {
    reference: 'issuedLCRef',
    applicant: 'parties.applicant',
    amount: 'amount',
    expiryDate: 'expiryDate'
  };

  return objectKeys(properties).reduce((result, key) => {
    result[key] =
      stateObject._type === StateType.LOCApplicationState
        ? locAppStateProperty(stateObject, properties[key])
        : stateObject._type === StateType.LOCState
        ? // @ts-ignore
          locStateProperty(stateObject, properties[key])
        : // @ts-ignore
          locAmendmentProperty(stateObject, properties[key]);
    return result;
  }, {} as OverviewUI);
};

export const entityToLatestUI = (
  entity: LOCApplicationAggregated,
  latestUI: LetterOfCreditStateObjectUI
): OverviewTableUI => ({
  ...latestUI,
  type: getType(entity)
});

export const entityToOriginalUI = (
  originalDc: Nullable<DataWrapper<LOCState>>,
  entity: LOCApplicationAggregated,
  originalUI: LetterOfCreditStateObjectUI
): OverviewTableUI => {
  const { locApp } = entity || {};
  return {
    ...originalUI,
    isOriginal: true,
    issued: locAppIssueDate(locApp) ? true : false,
    lastUpdatedTime: originalDc
      ? locStatelastUpdatedTime(originalDc)
      : locAppStateLastUpdatedTime(locApp),
    type: getType(entity)
  };
};

export const amendmentsToAmendmentsUI = (
  amendments: DataWrapper<LOCAmendmentState>[],
  entity: LOCApplicationAggregated,
  amendmentsUI: LetterOfCreditStateObjectUI[]
): OverviewTableUI[] => {
  // Return empty array if inputs are undefined
  if (!amendments || !amendmentsUI || !entity) {
    return [];
  }

  return amendments.reduce((accu, amendment) => {
    const amUI = amendmentsUI.find(
      ({ id }) => id === locAmendmentId(amendment)
    );
    if (amUI) {
      accu.push({
        ...amUI,
        lastUpdatedTime: locAmendmentlastUpdatedTime(amendment),
        presentedTime: locAmendmentProposeDate(amendment),
        issuedTimezoneId:
          locApplyAmendmentMarkAsIssuedDateAndTimezoneId(amendment)?.timezoneId,
        type: getType(entity)
      });
    }
    return accu;
  }, [] as OverviewTableUI[]);
};

export const presentationsToPresentationsUI = (
  presentations: DataWrapper<DemandPresentationState>[],
  presentationsUI: LetterOfCreditStateObjectUI[]
): OverviewTableUI[] => {
  // Return empty array if inputs are undefined
  if (!presentations || !presentationsUI) {
    return [];
  }

  return presentations.reduce((accu, presentation) => {
    const dpUI = presentationsUI.find(
      ({ id }) => id === presentationStateId(presentation)
    );
    if (dpUI) {
      accu.push({
        ...dpUI,
        presentedTime: presentationStateDate(presentation),
        dpSequenceNumber: presentationSequenceNumber(presentation)
      });
    }
    return accu;
  }, [] as OverviewTableUI[]);
};
