import React from 'react';
import { useTranslation } from 'react-i18next';

import LcForm from '../../../../components/LcForm';
import {
  AMENDMENT_STATUS,
  DC_AMENDMENT_ACCEPTANCE,
  DC_AMENDMENT_RESPONSE,
  FILTER_AMENDMENTS_OPTION
} from '../../../../constant/DCAmendment';
import { LcPipe } from '../../../../pipes';
import { diffLC } from '../../../../services';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';
import AmendmentReviewFieldHint from './AmendmentReviewFieldHint';
import { locAppOriginalProps } from '../../../../../appv2/utils/api/locApplicationState';

const AmendmentReviewForm = ({
  locApp,
  locData,
  dcAmendmentMap,
  amendmentFilter,
  formHeader
}) => {
  const { t } = useTranslation();

  const unfilteredAmendmentList =
    LocAmendUtils.convertLocAmendMapToList(dcAmendmentMap);
  const filteredAmendmentList = unfilteredAmendmentList
    .filter(filterAmendmentsBy(amendmentFilter))
    .reverse();
  const amendmentRecordMap = new Map(
    unfilteredAmendmentList.map((dcAmendment, index) => [
      LocAmendUtils.getLinearId(dcAmendment),
      {
        name: t(LocAmendUtils.getAmendmentName(dcAmendment), {
          index: index + 1
        }),
        ownResponse: t(
          LocAmendUtils.amendmentResponseListToI18nKeyMap(
            LocAmendUtils.getResponseByUser(dcAmendment)
          )
        )
      }
    ])
  );

  const allDiffHistory = filteredAmendmentList.map(dcAmendment => ({
    linearId: LocAmendUtils.getLinearId(dcAmendment),
    diffObjMap: diffLC(
      LcPipe.toForm(dcAmendment._data.originalProps),
      LcPipe.toForm(dcAmendment._data.props)
    )
  }));

  const dcAmendmentList = LocAmendUtils.convertLocAmendMapToList(dcAmendmentMap)
    .filter(filterAmendmentsBy(amendmentFilter))
    .reverse();

  const latestLcForm = LcPipe.toForm(
    filteredAmendmentList[0]?._data?.props ?? locAppOriginalProps(locApp)
  );
  const originalLcForm = LcPipe.toForm(locAppOriginalProps(locApp));

  return (
    dcAmendmentList && (
      <LcForm
        form={AMENDMENT_STATUS.VIEW.formName}
        formHeader={formHeader}
        content={latestLcForm}
        origin={originalLcForm}
        originalData={locData}
        currentFiles={latestLcForm.attachments}
        previousFiles={originalLcForm.attachments}
        renderFieldHintContent={(fieldName, toggleFieldHint, diffObjList) => (
          <AmendmentReviewFieldHint
            fieldName={fieldName}
            diffHistoryList={getDiffHistoryList(
              allDiffHistory,
              amendmentRecordMap,
              fieldName,
              diffObjList.map(it => it.subFieldName)
            )}
            toggleFieldHint={toggleFieldHint}
          />
        )}
        contractVersion={locApp?._data?.contractVersion}
      />
    )
  );
};

const filterAmendmentsBy = filterOption => locAmend => {
  if (
    LocAmendUtils.getAcceptanceStatus(locAmend) ===
      DC_AMENDMENT_ACCEPTANCE.REJECTED ||
    LocAmendUtils.getAcceptanceStatus(locAmend) ===
      DC_AMENDMENT_ACCEPTANCE.DISCARDED
  ) {
    return false;
  }
  const response = LocAmendUtils.getResponseByUser(locAmend, false);

  switch (filterOption) {
    case FILTER_AMENDMENTS_OPTION.ISSUED:
      return LocAmendUtils.isIssued(locAmend);
    case FILTER_AMENDMENTS_OPTION.ALL_ADVISED:
      return [
        DC_AMENDMENT_RESPONSE.ADVISE_ACCEPTED,
        DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED,
        DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED
      ].includes(response);
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITH_CONFIRMATION:
      return response === DC_AMENDMENT_RESPONSE.CONFIRM_ACCEPTED;
    case FILTER_AMENDMENTS_OPTION.ADVISED_WITHOUT_CONFIRMATION:
      return response === DC_AMENDMENT_RESPONSE.CONFIRM_REJECTED;
    case FILTER_AMENDMENTS_OPTION.ACCEPTED:
      return (
        LocAmendUtils.getAcceptanceStatus(locAmend) ===
        DC_AMENDMENT_ACCEPTANCE.ACCEPTED
      );
  }
};

/**
 * return amendment history by field
 * @param allDiffHistory
 * @param amendmentRecordMap
 * @param fieldName
 * @param subFieldNameList (optional)
 * @returns diff history by amendment
 *
 * Example:
 * [{
 *     name: "Amendment 2",
 *     ownResponse: "some-status",
 *     diffObjList: [{
 *         add: "some-value",
 *         subFieldName: "description"
 *     }, {
 *         remove: "some-value",
 *         subFieldName: "type"
 *     }]
 * }, {
 *     name: "Amendment 1",
 *     ownResponse: "some-status",
 *     diffObjList: [...]
 * }]
 */
const getDiffHistoryList = (
  allDiffHistory,
  amendmentRecordMap,
  fieldName,
  subFieldNameList
) => {
  if (
    fieldName.startsWith('documentsRequired') ||
    fieldName.startsWith('otherDocumentsRequired')
  ) {
    return allDiffHistory
      .map(it => ({
        ...(amendmentRecordMap.get(it.linearId) ?? {}),
        diffObjList: subFieldNameList
          .filter(
            subFieldName => !!it.diffObjMap[`${fieldName}.${subFieldName}`]
          )
          .map(subFieldName => ({
            ...it.diffObjMap[`${fieldName}.${subFieldName}`],
            subFieldName
          }))
      }))
      .filter(it => it.diffObjList.length > 0);
  } else {
    return allDiffHistory
      .filter(it => !!it.diffObjMap[fieldName])
      .map(it => ({
        ...(amendmentRecordMap.get(it.linearId) ?? {}),
        diffObjList: [it.diffObjMap[fieldName]]
      }));
  }
};

export default AmendmentReviewForm;
