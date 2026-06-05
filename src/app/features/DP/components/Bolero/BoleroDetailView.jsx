/* eslint-disable react-hooks/exhaustive-deps */

import { compose } from '@reduxjs/toolkit';
import { Col } from 'Layouts';
import { get } from 'lodash';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { formHeaderService } from 'Services';

import LegacyHint from '../../../../components/Common/LegacyHint';
import LoaderWithError from '../../../../components/Common/LoaderWithError';
import Notification from '../../../../components/Common/notification/Notification';
import { FormHeader } from '../../../../../appv2/components/Custom/FormHeader';
import { updateField } from '../../../../components/Form/redux/formSlice';
import { BOLERO_FORM_STATUS } from '../../../../constant/Bolero';
import withDCAccessCheck from '../../../../hocs/withDCAccessCheck';

import BoleroHistory from './BoleroHistory';
import BoleroUtils from './boleroUtils';
import { boleroDraftConfig } from './config/boleroDraftConfig';
import { boleroFlowMap } from './config/boleroFlowMap';
import { boleroFormMetaData } from './config/boleroFormMetaData';
import BoleroForm from './form/BoleroForm';
import BoleroFormFooter from './form/BoleroFormFooter';
import { initializeBoleroDetailView } from './slice';

const statusToI18nKeyMap = {
  [BOLERO_FORM_STATUS.BOL_ACTIVE]:
    'features.DP.components.Bolero.label.viewBoleroBillOfLading',
  [BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER]:
    'features.DP.components.Bolero.label.viewBoleroBillOfLading',
  [BOLERO_FORM_STATUS.BOL_SURRENDERED]:
    'features.DP.components.Bolero.label.viewBoleroBillOfLading',
  [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT]:
    'features.DP.components.Bolero.label.requestToSwitchToPaper',
  [BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT]:
    'features.DP.components.Bolero.label.requestToSurrender',
  [BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT]:
    'features.DP.components.Bolero.label.requestToNameToOrderParty',
  [BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST]:
    'features.DP.components.Bolero.label.switchToPaperRequest',
  [BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST]:
    'features.DP.components.Bolero.label.surrenderRequest',
  [BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST]:
    'features.DP.components.Bolero.label.nameToOrderPartyRequest',
  essDocs: 'common.label.essDOCS'
};

const BoleroDetailView = props => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const {
    isInitializing,
    initializationError,
    history,
    myRID,
    locApp,
    formStatus
  } = useSelector(state => state.bolero);
  const {
    isDisabled,
    actionToBeConfirmed,
    submissionError,
    current: formData,
    previous: previousFormData,
    draftFlow
  } = useSelector(state => state.form);

  useEffect(() => {
    const queryParams = new URLSearchParams(props.location.search);
    dispatch(
      initializeBoleroDetailView(
        {
          documentOriginRID: queryParams.get('documentOriginRID'),
          generalID: queryParams.get('generalID')
        },
        queryParams.get('bolLinearId')
      )
    );
  }, [props.location.search]);

  useEffect(() => {
    if (!isInitializing) {
      if (actionToBeConfirmed) {
        let action;
        if (draftFlow) {
          action = t(statusToI18nKeyMap[formData.detail.bblStatus]);
        } else {
          action = t(statusToI18nKeyMap[formStatus]);
        }
        formHeaderService.setTitle(
          t('features.DP.components.Bolero.BoleroDetailView.label.preview', {
            action
          })
        );
      } else if (draftFlow) {
        formHeaderService.setTitle(
          t('features.DP.components.Bolero.BoleroDetailView.label.review', {
            action: t(statusToI18nKeyMap[formData.detail.bblStatus])
          })
        );
      } else {
        formHeaderService.setTitle(t(statusToI18nKeyMap[formStatus]));
      }
      formHeaderService.setPreviousPath('/ui/bolero');
    }
  }, [
    formStatus,
    isInitializing,
    actionToBeConfirmed,
    formData,
    i18n.language,
    draftFlow
  ]);

  const formStatusForDisplay = draftFlow
    ? boleroDraftConfig[draftFlow][formStatus].useFormStatus
    : formStatus;
  const canUserNameHolderToOrder = BoleroUtils.canUserNameHolderToOrder(
    formData,
    myRID,
    locApp
  );
  const highlightDiff = !!(
    formStatusForDisplay && boleroFlowMap[formStatusForDisplay].highlightDiff
  );

  return (
    <Col className="has-padding-horizontal-large has-padding-vertical">
      <LoaderWithError isLoading={isInitializing} error={initializationError}>
        <FormHeader />

        {canUserNameHolderToOrder && (
          <LegacyHint
            status="bolero_nameHolderToOrder"
            messageParams={{ holderRID: get(formData, 'detail.holderRID') }}
          />
        )}
        {draftFlow && (
          <LegacyHint status={formStatus} draftActionFlow={draftFlow} />
        )}

        {submissionError && (
          <Notification type="danger">{submissionError}</Notification>
        )}

        <section className="lc-form-section">
          <div className="lc-form-section-body">
            <BoleroForm
              currentStatus={formStatusForDisplay}
              boleroList={[formData]}
              formData={formData}
              previousFormData={previousFormData}
              onChange={e => dispatch(updateField(e))}
              disabled={isDisabled}
              highlightDiff={highlightDiff}
            />
          </div>
        </section>

        <section className="lc-form-section">
          <BoleroHistory history={history} currentBoleroFormData={formData} />
        </section>

        <BoleroFormFooter
          flowMap={boleroFlowMap}
          metaData={boleroFormMetaData}
          // validationFn={validate}
        />
      </LoaderWithError>
    </Col>
  );
};

export default compose(withDCAccessCheck())(BoleroDetailView);
