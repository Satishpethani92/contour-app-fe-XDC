/* eslint-disable react-hooks/exhaustive-deps */

import { get } from 'lodash';
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Sticky from 'react-sticky-fill';

import Loader from '../../../components/Common/Loader';
import Notification from '../../../components/Common/notification/Notification';
import DCFormValidationErrorMessageList from '../../../components/LcForm/DCFormValidationErrorMessageList';
import { AMENDMENT_STATUS } from '../../../constant/DCAmendment';
import { DRAFT_STATUS } from '../../../constant/Draft';
import { USER_ROLE } from '../../../../appv2/constant/User';
import { httpService, userService } from '../../../services';
import { jsonToDCAmendmentErrorMap } from '../../../utils/dcAmendment/DcAmendmentValidation';
import LocAmendUtils from '../../../utils/dcAmendment/LocAmendUtils';
import DCAmendmentHint from '../components/DCAmendmentHint';
import { CardWithPadding } from '../Elements';

import AmendmentActionFooter from './components/AmendmentActionFooter';
import AmendmentDraftComment from './components/AmendmentDraftComment';
import AmendmentForm from './components/AmendmentForm';
import AmendmentSummary from './components/AmendmentSummary';
import {
  setDcAmendment,
  setLocDataOfDCAmendment
} from './redux/dcAmendmentDetailSlice';
import {
  dcAmendmentAvailableActionsSelector,
  dcAmendmentFooterStatusSelector
} from './redux/selector';
import { initializeDcAmendmentForm } from './redux/thunk';
import { currentRoleFromLcParties } from 'src/appv2/utils/api/utils';

const DCAmendmentDetail = ({ index, dcAmendment, locApp, locData }) => {
  const dispatch = useDispatch();
  const footerStatus = useSelector(dcAmendmentFooterStatusSelector);
  const actionsAvailable = useSelector(dcAmendmentAvailableActionsSelector);
  const {
    isFormValid,
    formErrors: { errorMap = [] } = {},
    submissionError,
    actionToBeConfirmed,
    draftFlow
  } = useSelector(state => state.form);
  const [isLoading, setIsLoading] = useState(true);
  const validationErrors = useMemo(
    () => jsonToDCAmendmentErrorMap(errorMap),
    [errorMap]
  );

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);

    const fetchAndOrAmendmentDraft = async () => {
      const linearId = get(dcAmendment, '_data.linearId.id');
      if (linearId) {
        try {
          let locOfDCAmendment;
          const andOrDraft = await httpService.getAmendmentAndOrDraftByLinearId(
            linearId
          );
          const draft = get(andOrDraft, 'drafts[0]');
          if (draft) {
            if (andOrDraft._data === null) {
              andOrDraft._data = {
                appLinId: get(draft, '_data.appLinId'),
                linearId: get(draft, '_data.amendmentId'),
                originalProps: locData.props,
                initiatedByApplicant:
                  currentRoleFromLcParties(
                    userService.getIdentity(),
                    locData.props.parties
                  ) === USER_ROLE.applicant,
                amendmentResponse: {}
              };
            }
            /** @info shape of args field depends on api. in case of issuing bank data is not put within the args.props field */
            andOrDraft._data.props = {
              ...andOrDraft._data.props,
              ...(draft.action.args.props ?? draft.action.args)
            };
          } else if (andOrDraft._data.locLinId?.id) {
            locOfDCAmendment = await httpService
              .getLc(andOrDraft._data.locLinId?.id)
              .catch(() => ({
                _data: locData
              }));
          }

          if (!isCancelled) {
            const role = LocAmendUtils.getCurrentUserRole(andOrDraft);
            dispatch(initializeDcAmendmentForm(andOrDraft));
            dispatch(setDcAmendment({ dcAmendment: andOrDraft, role }));
            dispatch(
              setLocDataOfDCAmendment(locOfDCAmendment?._data ?? locData)
            );
            setIsLoading(false);
          }
        } catch (e) {
          console.error(e);
          const role = LocAmendUtils.getCurrentUserRole(dcAmendment);
          dispatch(initializeDcAmendmentForm(dcAmendment));
          dispatch(setDcAmendment({ dcAmendment, role }));
          dispatch(setLocDataOfDCAmendment(locData));
          setIsLoading(false);
        }
      }
    };

    fetchAndOrAmendmentDraft();

    return () => {
      isCancelled = true;
    };
  }, [locData, dcAmendment]);

  return (
    <Loader isLoading={isLoading}>
      {(!isFormValid || submissionError) && (
        <Sticky>
          <div id="dc-form-error-message-container">
            {!isFormValid && (
              <DCFormValidationErrorMessageList
                type={'danger'}
                validationErrors={validationErrors}
              />
            )}
            {submissionError && (
              <Notification type="danger" className="no-print">
                {submissionError}
              </Notification>
            )}
          </div>
        </Sticky>
      )}
      <DCAmendmentHint
        status={footerStatus}
        draftActionFlow={draftFlow}
        locAmend={dcAmendment}
      />
      <CardWithPadding>
        {!actionToBeConfirmed &&
        FORM_NAME_SHOWING_FORM.includes(footerStatus) ? (
          <AmendmentForm
            header={'components.LcForm.label.amendDc'}
            contractVersion={locApp?._data?.contractVersion}
          />
        ) : (
          <AmendmentSummary
            index={index}
            locApp={locApp}
            isPreview={!!actionToBeConfirmed}
          />
        )}
        {actionsAvailable.length > 0 &&
          ![DRAFT_STATUS.VERIFY, DRAFT_STATUS.APPROVE].includes(
            footerStatus
          ) && <AmendmentDraftComment />}
      </CardWithPadding>
      <AmendmentActionFooter />
    </Loader>
  );
};

const FORM_NAME_SHOWING_FORM = [
  AMENDMENT_STATUS.DRAFT_UPDATE_INPUT.formName,
  AMENDMENT_STATUS.EDIT_APPLICANT.formName,
  AMENDMENT_STATUS.EDIT_BENEFICIARY.formName,
  AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITH_CONFIRMATION_INPUT.formName,
  AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITHOUT_CONFIRMATION_INPUT
    .formName,
  AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK_INPUT.formName,
  AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK_INPUT.formName
];

export default DCAmendmentDetail;
