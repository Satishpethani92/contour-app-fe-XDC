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
  presentationsToPresentationsUI
} from '../api/transformLoc';

export const initialiseDashboardFromLoc = (): AppThunkAction<
  void,
  LetterOfCreditSliceState
> => {
  return async (dispatch, getState) => {
    const locState = getState()[LocIdentifier];
    console.log('[initialiseDashboardFromLoc] LetterOfCredit state:', locState);

    const {
      entity,
      originalLoc,
      presentations,
      amendments,
      latestUI,
      originalUI,
      amendmentsUI,
      presentationsUI
    } = locState || {};

    console.log('[initialiseDashboardFromLoc] Data:', {
      hasEntity: !!entity,
      hasOriginalLoc: !!originalLoc,
      presentationsCount: presentations?.length || 0,
      amendmentsCount: amendments?.length || 0,
      hasLatestUI: !!latestUI,
      hasOriginalUI: !!originalUI
    });

    dispatch(setOverview(entityToOverviewUI(entity)));

    if (originalUI) {
      dispatch(
        setOriginal(entityToOriginalUI(originalLoc, entity, originalUI))
      );
    }

    // Fix: Only sync if latestUI exists in LetterOfCredit state
    if (latestUI) {
      dispatch(setLatest(latestUI));
    }

    dispatch(
      setAmendments(amendmentsToAmendmentsUI(amendments, entity, amendmentsUI))
    );
    dispatch(
      setPresentations(
        presentationsToPresentationsUI(presentations, presentationsUI)
      )
    );

    console.log('[initialiseDashboardFromLoc] Sync complete');
  };
};
