import { AppThunkAction } from 'src/store';
import {
  IDENTIFIER as LocIdentifier,
  LetterOfCreditSliceState
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  setAmendments,
  setLatest,
  setOriginal,
  setOverview,
  setPresentations
} from './slice';
import {
  entityToOriginalUI,
  entityToOverviewUI,
  amendmentsToAmendmentsUI,
  presentationsToPresentationsUI,
  entityToLatestUI
} from '../api/transformLoc';

export const initialiseDashboardFromLoc = (): AppThunkAction<
  void,
  LetterOfCreditSliceState
> => {
  return async (dispatch, getState) => {
    const {
      entity,
      originalLoc,
      presentations,
      amendments,
      latestUI,
      originalUI,
      amendmentsUI,
      presentationsUI
    } = getState()[LocIdentifier];

    dispatch(setOverview(entityToOverviewUI(entity)));

    if (originalUI) {
      dispatch(
        setOriginal(entityToOriginalUI(originalLoc, entity, originalUI))
      );
    }

    if (latestUI) {
      dispatch(setLatest(entityToLatestUI(entity, latestUI)));
    }

    dispatch(
      setAmendments(amendmentsToAmendmentsUI(amendments, entity, amendmentsUI))
    );
    dispatch(
      setPresentations(
        presentationsToPresentationsUI(presentations, presentationsUI)
      )
    );
  };
};
