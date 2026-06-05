import { AnyAction, createAsyncThunk, ThunkDispatch } from '@reduxjs/toolkit';
import { RootState } from 'src/store';
import {
  getLocAggregatedById,
  getLocCancellation,
  getPresentationWip,
  getProductDesignatedVersion
} from 'src/appv2/services';
import {
  locStateLatest,
  locStateOriginal,
  locStateParties,
  locStateVersion
} from 'src/appv2/utils/api/locState';
import {
  locAppStateData,
  locAppStateVersion
} from 'src/appv2/utils/api/locApplicationState';
import { locHasApplication } from 'src/appv2/utils/api/locAggregated';
import {
  BusinessAccess,
  FEException,
  LOCApplicationAggregated,
  Membership,
  PresentationStatus
} from 'src/types';
import {
  IdentitySliceState,
  identityVersionMapSelector
} from 'src/appv2/modules/identity';
import {
  amendmentsToAmendmentsUI,
  entityToLatestUI,
  entityToOriginalUI,
  presentationsToPresentationsUI,
  sortedAmendments,
  sortedPresentations
} from '../api/transform';
import {
  setEntity,
  setAmendments,
  setPresentations,
  setLatestLoc,
  setVersion,
  setOriginalLoc,
  setPartiesInLoc,
  setReady
} from './slice';
import {
  FetchLocByIdParams,
  IDENTIFIER,
  LetterOfCreditSavedPresentationAction,
  LetterOfCreditSliceState
} from './common';
import { UserSliceState } from 'src/appv2/modules/user/common';
import { responseToWipUI } from '../features/Dashboard/api/transformWip';
import { BnoProducts } from '../enum';
import { setBnoVersions } from '../features/DocumentCredit/redux';
import { applicationVersion } from 'src/appv2/utils/version';
import { locAmendVersion } from 'src/appv2/utils/api/locAmendmentState';
import {
  presentationStateStatus,
  presentationStateVersion
} from 'src/appv2/utils/api/presentationState';
import { isCancelledSelector } from './selector';
import { userStateSelector } from 'src/appv2/modules/user';

export const getSavedPresentationDraft = createAsyncThunk<
  LetterOfCreditSavedPresentationAction['payload'],
  string,
  {
    state: UserSliceState;
  }
>(
  `${IDENTIFIER}/getSavedPresentationDraft`,
  async (id, { getState, rejectWithValue }) => {
    const { currentUserRoles } = getState().user;
    const isMaker = currentUserRoles?.businessAccess?.includes(
      BusinessAccess.CREATE
    );
    try {
      if (isMaker) {
        const savedPresentation = await getPresentationWip(id);
        return {
          raw: savedPresentation,
          ui: responseToWipUI(savedPresentation)
        };
      }
    } catch {
      rejectWithValue(FEException.silent);
    }
  }
);

const fetchBnoVersions = async (
  dispatch: ThunkDispatch<unknown, unknown, AnyAction>
) => {
  const bnoVersions = await getProductDesignatedVersion();
  const dcProductVersion = bnoVersions?.contents.find(
    item => item.product === BnoProducts.DC
  );
  dispatch(setBnoVersions(bnoVersions));
  return dcProductVersion?.cordappVersion;
};

const dispatchMultiples = async (
  dispatch: ThunkDispatch<unknown, unknown, AnyAction>,
  getState: () => RootState & LetterOfCreditSliceState & IdentitySliceState,
  entity: LOCApplicationAggregated,
  currentIdentity: Membership
) => {
  dispatch(setEntity(entity));
  const state = getState();
  const isCancelled = isCancelledSelector(state);
  const { currentUser } = userStateSelector(getState() as any);
  const amendments = sortedAmendments(entity);
  dispatch(
    setAmendments({
      raw: amendments,
      ui: amendmentsToAmendmentsUI(
        amendments,
        entity.currentApprovers,
        currentUser,
        entity,
        isCancelled
      )
    })
  );

  const presentations = sortedPresentations(entity);
  const dpCancelled = presentations.some(
    presentation =>
      presentationStateStatus(presentation) === PresentationStatus.Cancelled
  );
  dispatch(
    setPresentations({
      raw: presentations,
      ui: await presentationsToPresentationsUI(
        presentations,
        entity.currentApprovers,
        currentUser,
        dpCancelled,
        entity
      )
    })
  );

  const originalLoc = locStateOriginal(entity.locList);

  /*
   VTX-7861 Original DC will always be retrieved from LOCApplicationState and BE will return it even after cancellation.
   In the scenario of new party introduced via DP and new party in ongoing Amendment, they will not be able to view Original DC.
  */
  if (locHasApplication(entity)) {
    dispatch(
      setOriginalLoc({
        raw: originalLoc,
        ui: entityToOriginalUI(entity, currentUser)
      })
    );
  }

  const latestLoc = locStateLatest(entity.locList);
  dispatch(
    setLatestLoc({
      raw: latestLoc,
      ui: latestLoc ? entityToLatestUI(entity, amendments) : undefined
    })
  );

  const parties = latestLoc
    ? locStateParties(latestLoc)
    : locAppStateData(entity.locApp)?.partiesFromStates;

  dispatch(setPartiesInLoc(parties));
  const cordaVersions = identityVersionMapSelector(getState());

  /*
@Note: Have the contract version set only when the locapp is created and the version given by BE.
During initial DC drafts process, fetch the latest BNO versions and use that only in case of error fallback to lowest version of parties involved.
@AnotherNote: locApp is not always available. When a new party added during DP/Amendment, version is retrieved via other state.
*/

  if (locAppStateVersion(entity.locApp)) {
    const version = locAppStateVersion(entity.locApp);
    dispatch(setVersion(version));
  } else if (presentationStateVersion(entity.dpList[0])) {
    const version = presentationStateVersion(entity.dpList[0]);
    dispatch(setVersion(version));
  } else if (locStateVersion(entity.locList[0])) {
    const version = locStateVersion(entity.locList[0]);
    dispatch(setVersion(version));
  } else if (locAmendVersion(entity.locAmend[0])) {
    const version = locAmendVersion(entity.locAmend[0]);
    dispatch(setVersion(version));
  } else {
    try {
      const version = await fetchBnoVersions(dispatch);
      dispatch(setVersion(version));
    } catch {
      const fallbackVersion = applicationVersion(
        cordaVersions,
        currentIdentity.party,
        locStateParties(originalLoc),
        locAppStateVersion(entity.locApp)
      );
      dispatch(setVersion(fallbackVersion));
    }
  }
  dispatch(setReady(true));
};

export const getLocCancellable = createAsyncThunk<
  string,
  string,
  { state: LetterOfCreditSliceState & IdentitySliceState }
>(`${IDENTIFIER}/getLocCancellable`, id =>
  getLocCancellation(id).then(uniqueId => uniqueId.id)
);

export const fetchLocById = createAsyncThunk<
  LOCApplicationAggregated,
  FetchLocByIdParams,
  {
    state: RootState & LetterOfCreditSliceState & IdentitySliceState;
  }
>(
  `${IDENTIFIER}/fetchLocById`,
  (params, { dispatch, getState, rejectWithValue }) =>
    getLocAggregatedById(params).then(response => {
      const { currentIdentity } = getState().identity;
      if (!currentIdentity) {
        return rejectWithValue(FEException.missingCurrentIdentity);
      }
      dispatch(getLocCancellable(params.id));
      dispatchMultiples(dispatch, getState, response, currentIdentity);
      return response;
    })
);

export const refreshLocFromDclist = createAsyncThunk<
  LOCApplicationAggregated,
  FetchLocByIdParams,
  {
    state: RootState & LetterOfCreditSliceState & IdentitySliceState;
  }
>(
  `${IDENTIFIER}/refreshLocFromDclist`,
  (params, { dispatch, getState, rejectWithValue }) => {
    return new Promise<LOCApplicationAggregated>((resolve, reject) => {
      const { entities } = getState().dcList as {
        entities: LOCApplicationAggregated[];
      };
      const foundEntity = entities.find(item => item.uuid === params.id);
      !!foundEntity ? resolve(foundEntity) : reject();
    })
      .then(response => {
        const { currentIdentity } = getState().identity;
        if (!currentIdentity) {
          return rejectWithValue(FEException.missingCurrentIdentity);
        }
        dispatch(getLocCancellable(params.id));
        dispatchMultiples(dispatch, getState, response, currentIdentity);
        return response;
      })
      .catch(() => dispatch(fetchLocById(params)).unwrap());
  }
);
