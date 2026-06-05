import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';

import Disclaimer from '../../../../components/Common/Disclaimer';
import FormFooter from '../../../../components/Form/FormFooter';
import {
  backFromConfirm,
  confirmAction
} from '../../../../components/Form/redux/formSlice';
import {
  DC_AMENDMENT_ACTION_TYPE,
  DC_AMENDMENT_DRAFT_FLOW
} from '../../../../constant/DCAmendment';
import { DRAFT_ACTION } from '../../../../constant/Draft';
import { dcAmendmentDraftConfig } from '../dcAmendmentDraftConfig';
import { dcAmendmentActions } from '../redux/dcAmendmentActions';
import { dcAmendmentAvailableActionsSelector } from '../redux/selector';
import { dispatchDcAmendmentAction } from '../redux/thunk';
import { useBNOCacheAlert } from 'src/appv2/modules/app';

const AmendmentActionFooter = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const actionsAvailable = useSelector(dcAmendmentAvailableActionsSelector);
  const { isSubmitting, actionToBeConfirmed, draftFlow } = useSelector(
    state => state.form
  );

  const [isBNOCacheExpired] = useBNOCacheAlert();

  const handleAction = action => {
    dispatch(dispatchDcAmendmentAction(action, history));
  };

  const confirm = action => {
    if (
      [DRAFT_ACTION.UPDATE, DC_AMENDMENT_ACTION_TYPE.TRY_DRAFT_EDIT].includes(
        action.type
      )
    ) {
      dispatch(
        confirmAction(
          dcAmendmentActions,
          action,
          history,
          dcAmendmentDraftConfig[draftFlow].argsBuilder
        )
      );
    } else {
      dispatch(confirmAction(dcAmendmentActions, action, history));
    }
  };

  const back = () => {
    dispatch(backFromConfirm());
  };

  return (
    <>
      {actionToBeConfirmed &&
        (actionToBeConfirmed.type ===
          DC_AMENDMENT_ACTION_TYPE.SUBMIT_TO_ISSUING_BANK ||
          (actionToBeConfirmed.type === DRAFT_ACTION.UPDATE &&
            [
              DC_AMENDMENT_DRAFT_FLOW.PROPOSE_AMENDMENT_TO_ISSUING_BANK,
              DC_AMENDMENT_DRAFT_FLOW.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK
            ].includes(draftFlow))) && <Disclaimer />}
      <FormFooter
        isReadOnly={isBNOCacheExpired}
        isSubmitting={isSubmitting}
        actionsAvailable={actionsAvailable}
        actionToBeConfirmed={actionToBeConfirmed}
        onActionDispatch={handleAction}
        onConfirm={confirm}
        onBack={back}
      />
    </>
  );
};

export default AmendmentActionFooter;
