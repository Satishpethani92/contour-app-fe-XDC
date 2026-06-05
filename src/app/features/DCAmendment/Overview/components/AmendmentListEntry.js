import { get } from 'lodash';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { getAsyncWorkflowState } from 'src/appv2/utils/api/asyncWorkflow';

import {
  Flag,
  FlagTd,
  StyledTd,
  StyledTr
} from '../../../../components/Common/Table';
import { DC_AMENDMENT_ACCEPTANCE } from '../../../../constant/DCAmendment';
import {
  DC_FORM_FIELD_LIST,
  DC_FORM_FIELD_SET_LIST
} from '../../../../constant/DcForm';
import { DRAFT_STATUS } from '../../../../constant/Draft';
import { AmendmentConversion } from '../../../../convert';
import { LcPipe, nameParser } from '../../../../pipes';
import {
  diffLC,
  groupDiffIntoFieldSet,
  userService
} from '../../../../services';
import { mergeLocAmendDraftIntoLcForm } from '../../../../utils/dcAmendment/DcAmendmentMapper';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';

import AmendmentStatusIcon from './AmendmentStatusIcon';
import FieldUpdatedIcon from './FieldUpdatedIcon';

const acceptanceStatusToI18nKeyMap = acceptanceStatus => {
  switch (acceptanceStatus) {
    case DC_AMENDMENT_ACCEPTANCE.ACCEPTED:
      return 'common.label.accepted';
    case DC_AMENDMENT_ACCEPTANCE.REJECTED:
      return 'common.label.rejected';
    case DC_AMENDMENT_ACCEPTANCE.ACTIVE:
      return '-';
    case DC_AMENDMENT_ACCEPTANCE.DISCARDED:
      return 'common.label.discarded';
  }
};

const FieldToBeAmended = ({ fieldPath }) => {
  const { t } = useTranslation();
  const [transKey, documentType] =
    AmendmentConversion.getAmendmentTitle(fieldPath);
  const title = t(transKey, { documentType });
  return (
    <p>
      <FieldUpdatedIcon />
      <span>{title}</span>
    </p>
  );
};

const AmendmentListEntry = ({
  dcAmendment,
  index,
  onViewDCAmendmentDetail
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  let hasAction;
  const draftObj = LocAmendUtils.getDraftObjFromAndOrDraft(dcAmendment);
  const hasPartyAction = LocAmendUtils.hasPartyAction(dcAmendment);
  if (draftObj.status) {
    hasAction = hasPartyAction && draftObj.status !== DRAFT_STATUS.VIEW;
  } else {
    hasAction = userService.isMaker() && hasPartyAction;
  }

  const isIssued = LocAmendUtils.isIssued(dcAmendment);
  const otherPartyResponses = LocAmendUtils.listPartiesResponses(
    dcAmendment,
    false,
    false,
    false
  );
  const diff = useMemo(
    () =>
      groupDiffIntoFieldSet(
        diffLC(
          LcPipe.toForm(get(dcAmendment, '_data.originalProps')),
          mergeLocAmendDraftIntoLcForm(
            LcPipe.toForm(get(dcAmendment, '_data.props')),
            LocAmendUtils.getDraftObjFromAndOrDraft(dcAmendment)
          )
        )
      ),
    [dcAmendment]
  );
  const ownResponse = LocAmendUtils.getResponseByUser(dcAmendment);
  const acceptanceStatus = dcAmendment._data?.acceptanceStatus;

  const isPendingSend = getAsyncWorkflowState(dcAmendment)?.pending;

  return (
    <>
      <StyledTr
        isActive={hasAction}
        onClick={() => setIsExpanded(isExpanded => !isExpanded)}
      >
        <FlagTd>{hasAction && <Flag />}</FlagTd>
        <StyledTd>
          {t(LocAmendUtils.getAmendmentName(dcAmendment), { index })}
        </StyledTd>
        <StyledTd alignCenter>
          {isPendingSend ? (
            t('common.text.status.pendingSend')
          ) : (
            <AmendmentStatusIcon
              ownResponse={LocAmendUtils.getResponseByUser(dcAmendment)}
              acceptanceStatus={acceptanceStatus}
              isIssued={isIssued}
            />
          )}
        </StyledTd>
        <StyledTd>
          {ownResponse
            ? t(LocAmendUtils.amendmentStatusToI18nKeyMap(ownResponse))
            : '-'}
        </StyledTd>
        <StyledTd>
          {acceptanceStatus
            ? t(acceptanceStatusToI18nKeyMap(acceptanceStatus))
            : '-'}
        </StyledTd>
      </StyledTr>
      {isExpanded && (
        <RowDetail>
          <FlagTd />
          <StyledTd />
          <StyledTd>
            <CurrentAction>
              {t(
                'features.DCAmendment.Overview.components.AmendmentList.label.requestedBy',
                {
                  requester: nameParser.beautify(
                    LocAmendUtils.getRequester(dcAmendment)
                  )
                }
              )}
            </CurrentAction>
            <FieldToBeAmendedContainer>
              {DC_FORM_FIELD_SET_LIST.filter(
                fieldSetKey => !!diff[fieldSetKey]
              ).map(fieldSetKey =>
                DC_FORM_FIELD_LIST[fieldSetKey]
                  .filter(fieldPath => !!diff[fieldSetKey][fieldPath])
                  .map(fieldPath => (
                    <FieldToBeAmended key={fieldPath} fieldPath={fieldPath} />
                  ))
                  .concat(
                    Object.keys(diff[fieldSetKey])
                      .filter(
                        fieldPath =>
                          !DC_FORM_FIELD_LIST[fieldSetKey].includes(
                            fieldPath
                          ) && !!diff[fieldSetKey][fieldPath]
                      )
                      .map(fieldPath => (
                        <FieldToBeAmended
                          key={fieldPath}
                          fieldPath={fieldPath}
                        />
                      ))
                  )
              )}
            </FieldToBeAmendedContainer>
            {otherPartyResponses.length > 0 && (
              <>
                <ActionTakenByOtherPartiesHeader>
                  {t(
                    'features.DCAmendment.Overview.components.AmendmentList.label.actionTakenByOtherParties'
                  )}
                </ActionTakenByOtherPartiesHeader>
                <ActionTakenByOtherPartiesContent>
                  {otherPartyResponses.map(([identity, response]) => (
                    <p key={identity}>
                      {nameParser.beautify(identity)}{' '}
                      <LowercaseSpan>
                        {t(
                          LocAmendUtils.amendmentResponseListToI18nKeyMap(
                            response
                          )
                        )}
                      </LowercaseSpan>
                    </p>
                  ))}
                </ActionTakenByOtherPartiesContent>
              </>
            )}
          </StyledTd>
          <StyledTd />
          <StyledTd alignCenter>
            <DetailLink
              onClick={() =>
                onViewDCAmendmentDetail(LocAmendUtils.getLinearId(dcAmendment))
              }
            >
              {t(
                'features.DCAmendment.Overview.components.AmendmentList.label.view'
              )}
            </DetailLink>
          </StyledTd>
        </RowDetail>
      )}
    </>
  );
};

const RowDetail = styled(StyledTr)`
  background-color: #f9f9f9;
`;

const CurrentAction = styled.div`
  margin-bottom: 8px;
  font-weight: bold;
  line-height: 1.43;
`;

const FieldToBeAmendedContainer = styled.div`
  p {
    margin-bottom: 8px;
    line-height: 1.43;

    &:last-child {
      margin-bottom: 12px;
    }
  }
`;

const ActionTakenByOtherPartiesHeader = styled.div`
  margin-bottom: 8px;
  font-size: 12px;
  line-height: 1.33;
  color: #757575;
`;

const ActionTakenByOtherPartiesContent = styled.div`
  line-height: 1.43;
`;

const LowercaseSpan = styled.span`
  text-transform: lowercase;
`;

const DetailLink = styled.p`
  color: #0087dd;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const areEqual = (prevProps, nextProps) => {
  return (
    LocAmendUtils.getLinearId(prevProps.dcAmendment) ===
    LocAmendUtils.getLinearId(nextProps.dcAmendment)
  );
};
export default React.memo(AmendmentListEntry, areEqual);
