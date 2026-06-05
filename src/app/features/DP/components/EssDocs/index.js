/* eslint-disable react-hooks/exhaustive-deps */

import NotificationBasic from 'Components/Common/notification/NotificationBasic';
import { GridColumn, GridRow } from 'Components/Grid';
import { get, uniq } from 'lodash';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Accordion from '../../../../components/Common/Accordion';
import LoaderWithError from '../../../../components/Common/LoaderWithError';
import {
  ESS_DOCS_DRAFT_FLOW,
  ESS_DOCS_FORM_STATUS,
  ESS_DOCS_STATUS
} from '../../../../constant/EssDocs';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import { usePromise } from '../../../../hooks/usePromise';
import {
  formHeaderService,
  httpService,
  userService
} from '../../../../services';

import EssDocsForm from './components/EssDocsForm';
import RequiredDocumentsView from './components/RequiredDocumentsView';
import EssDocsUtils from './EssDocsUtils';

const EssDocs = ({
  originalFormData = EssDocsUtils.initialFormData,
  originalFormStatus = ESS_DOCS_FORM_STATUS.essDocs_select,
  userRole,
  lc,
  forwardParties,
  disabled = false,
  isPreview = false,
  onChange,
  onSurrender,
  shouldResetFormTitle,
  essDocsDraft
}) => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState(originalFormData);
  const [formStatus, setFormStatus] = useState(originalFormStatus);
  const [{ isLoading, error, data: { eSetList = [], customers } = {} }] =
    usePromise(
      initializeEssDocs(
        userRole,
        lc,
        userRole === USER_ROLE.beneficiary && !disabled
      )
    );
  const [
    {
      isLoading: isDetailLoading,
      data: { eSetObj: { eSet, isActive, isReturned } = {}, eSetActions } = {}
    },
    runFetchESet
  ] = usePromise(
    fetchESet(originalFormData?.detail?.eSetId?.parcelId, disabled)
  );
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (shouldResetFormTitle) {
      formHeaderService.setTitle(t('common.label.essDOCS'));
    }
  }, [i18n.language]);

  /**
   * This effect initializes detail form when user select a eSet
   */
  useEffect(() => {
    if (userRole === USER_ROLE.beneficiary && !disabled && eSet) {
      const nextFormData = EssDocsUtils.buildEssDocsFormData(
        eSet,
        isActive,
        isReturned,
        customers
      );
      let nextFormStatus;
      if (eSet?.draft) {
        const approveActions =
          (eSetActions?.draftActions ?? []).find(
            it => it.flowName === eSet?.draft?.flowName
          )?.approveActions ?? [];
        const canSubmitDraft =
          (userService.isMaker() && approveActions.includes('CREATE')) ||
          (userService.isChecker() && approveActions.includes('CHECK')) ||
          (userService.isApprover() && approveActions.includes('APPROVE'));
        nextFormStatus = canSubmitDraft
          ? ESS_DOCS_FORM_STATUS.essDocs_transfer_draft_view_with_select
          : ESS_DOCS_FORM_STATUS.essDocs_view;
      } else {
        const approveActions =
          (eSetActions?.draftActions ?? []).find(
            it => it.flowName === ESS_DOCS_DRAFT_FLOW.BLANK_ENDORSE
          )?.approveActions ?? [];
        const canSubmitDraft =
          (userService.isMaker() && approveActions.includes('CREATE')) ||
          (userService.isChecker() && approveActions.includes('CHECK')) ||
          (userService.isApprover() && approveActions.includes('APPROVE'));

        if (
          originalFormData &&
          originalFormData.detail?.eSetId?.parcelId ===
            nextFormData.detail.eSetId.parcelId
        ) {
          nextFormData.detail.nextTransferType =
            originalFormData?.detail?.nextTransferType;
        }
        nextFormStatus =
          canSubmitDraft && EssDocsUtils.canTransfer(nextFormData)
            ? ESS_DOCS_FORM_STATUS.essDocs_transfer
            : ESS_DOCS_FORM_STATUS.essDocs_view;
      }
      setFormData(nextFormData);
      setFormStatus(nextFormStatus);
    }
  }, [eSet, isActive, customers, disabled, userRole, eSetActions]);

  const { documentsRequired, otherDocumentsRequired } = lc;

  const forwardPartiesWithEssDocs = uniq(Object.values(forwardParties)).filter(
    identity => !!get(customers, [identity, 'customerId'])
  );

  const updateFormData = e => {
    if (e.fieldName === 'eSetId') {
      setFormStatus(ESS_DOCS_FORM_STATUS.essDocs_select);
      setFormData(EssDocsUtils.initialFormData);
      onChange(null, []);
      setValidationErrors({});
      runFetchESet(fetchESet(e.value.parcelId));
    } else {
      setFormData(prevForm => ({
        ...prevForm,
        [e.fieldSetName]: {
          ...prevForm[e.fieldSetName],
          [e.fieldName]: e.value
        }
      }));
    }
  };

  const save = () => {
    const { isValid, errors, errorNotifications } = EssDocsUtils.validate(
      formData,
      formStatus
    );
    if (!isValid) {
      onChange(null, errorNotifications);
      setValidationErrors(errors);
    } else {
      onChange({
        formData,
        formStatus,
        eSetActions,
        draft: essDocsDraft || eSet?.draft
      });
      if (formStatus === ESS_DOCS_FORM_STATUS.essDocs_surrender_input) {
        onSurrender();
      }
      setValidationErrors({});
    }
  };

  const EssDocsFormContainer = isPreview ? React.Fragment : Accordion;
  const isFormDisabled = disabled || !!essDocsDraft;

  return (
    <LoaderWithError isLoading={isLoading} error={error}>
      {!isPreview && (
        <Accordion header={'features.DP.EssDocs.header.documentDetails'}>
          <RequiredDocumentsView
            documentsRequired={documentsRequired}
            otherDocumentsRequired={otherDocumentsRequired}
          />
        </Accordion>
      )}

      <EssDocsFormContainer
        header={t('features.DP.EssDocs.header.documentFromEssDocs')}
      >
        <LoaderWithError isLoading={isDetailLoading}>
          {userRole === USER_ROLE.beneficiary &&
            formStatus === ESS_DOCS_FORM_STATUS.essDocs_view &&
            !isFormDisabled &&
            (eSetActions?.draftActions ?? []).length === 0 && (
              <GridRow>
                <StyledGridColumn>
                  <NotificationBasic type="danger">
                    {t('features.DP.components.EssDocs.error.invalidESet')}
                  </NotificationBasic>
                </StyledGridColumn>
              </GridRow>
            )}

          <EssDocsForm
            currentStatus={formStatus}
            formData={formData}
            role={userRole}
            eSetList={eSetList}
            forwardParties={forwardPartiesWithEssDocs}
            onChange={updateFormData}
            disabled={isFormDisabled}
            updateFormStatus={setFormStatus}
            isPreview={isPreview}
            errors={validationErrors}
          />
        </LoaderWithError>
      </EssDocsFormContainer>

      {!isPreview &&
        [
          ESS_DOCS_FORM_STATUS.essDocs_transfer,
          ESS_DOCS_FORM_STATUS.essDocs_transfer_draft_view_with_select,
          ESS_DOCS_FORM_STATUS.essDocs_return,
          ESS_DOCS_FORM_STATUS.essDocs_surrender_input
        ].includes(formStatus) &&
        !disabled &&
        !EssDocsUtils.isSurrendered(formData) && (
          <div className="lc-form-footer">
            <div className="vt-col is-12">
              <button onClick={save} className="vt-btn is-primary">
                {t('common.button.saveAndNext')}
              </button>
            </div>
          </div>
        )}
    </LoaderWithError>
  );
};

const initializeEssDocs = (userRole, lcProps, isFetchList) => async () => {
  const customers = await httpService.listEssDocsCustomers();
  let eSetList = [];
  if (isFetchList) {
    eSetList = (await httpService.getESets()).filter(
      it =>
        it.status === ESS_DOCS_STATUS.TITLE_HELD ||
        it.status === ESS_DOCS_STATUS.CONTOUR_DRAFTED
    );
  }
  return {
    eSetList,
    customers
  };
};

const fetchESet = (parcelId, isFormDisabled) => async () => {
  if (parcelId && !isFormDisabled) {
    const [eSetObj, eSetActions] = await Promise.all([
      httpService.getESetByParcelId(parcelId),
      httpService.getESetActions(parcelId)
    ]);
    return {
      eSetObj,
      eSetActions
    };
  } else {
    return {
      eSetObj: {},
      eSetActions: {}
    };
  }
};

const StyledGridColumn = styled(GridColumn)`
  padding-bottom: 0;
`;

export default EssDocs;
