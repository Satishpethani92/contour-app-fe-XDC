import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { withRouter } from 'react-router-dom';

import FormFooter from '../../../../../components/Form/common/FormFooter';
import {
  backFromConfirm,
  confirmAction
} from '../../../../../components/Form/redux/formSlice';
import { DRAFT_ACTION } from '../../../../../constant/Draft';
import { boleroActionMap } from '../boleroAction';
import BoleroUtils from '../boleroUtils';
import { boleroDraftConfig } from '../config/boleroDraftConfig';
import { dispatchBoleroFormAction } from '../slice';

const BoleroFormFooter = props => {
  const { metaData, flowMap, validationFn, history } = props;
  const dispatch = useDispatch();
  const { locApp, myRID, formStatus } = useSelector(state => state.bolero);
  const {
    isSubmitting,
    actionToBeConfirmed,
    current: formData,
    draftFlow
  } = useSelector(state => state.form);

  const handleActionDispatch = action =>
    dispatch(
      dispatchBoleroFormAction(
        action,
        formStatus,
        formData,
        metaData,
        validationFn,
        history
      )
    );

  const handleConfirm = action => {
    if (action.type === DRAFT_ACTION.UPDATE) {
      dispatch(
        confirmAction(
          boleroActionMap,
          action,
          history,
          boleroDraftConfig[draftFlow][formStatus].argsBuilder
        )
      );
    } else {
      dispatch(confirmAction(boleroActionMap, action, history));
    }
  };

  const handleBack = () => dispatch(backFromConfirm());

  const actionsAvailable = BoleroUtils.getBoleroActionsByConditions(
    flowMap[formStatus],
    formData,
    locApp,
    myRID
  );

  return (
    <FormFooter
      isSubmitting={isSubmitting}
      actionToBeConfirmed={actionToBeConfirmed}
      actionsAvailable={actionsAvailable}
      onActionDispatch={handleActionDispatch}
      onConfirm={handleConfirm}
      onBack={handleBack}
    />
  );
};

export default withRouter(BoleroFormFooter);
