import { createAsyncThunk } from '@reduxjs/toolkit';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { getRecentDcs } from 'src/appv2/services';
import {
  locAppProps,
  locAppStateId
} from 'src/appv2/utils/api/locApplicationState';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { DataWrapper, LOCApplicationState, StateProperties } from 'src/types';
import { IDENTIFIER, TransactionsSliceState, TRecentDc } from './common';

export const fetchRecentDcs = createAsyncThunk<
  TRecentDc[],
  void,
  { state: TransactionsSliceState }
>(`${IDENTIFIER}/fetchRecentDcs`, async () => {
  try {
    const recentDcResponse: DataWrapper<LOCApplicationState>[] =
      await getRecentDcs();

    return recentDcResponse
      .filter(dc => !!locAppProps(dc))
      .map(dc => {
        const props = locAppProps(dc) as StateProperties;

        const date = formatDateTime(
          props?.applicationDate.replace(/-/g, '/'),
          DateTimeFormat.LongDate
        );

        const parties = props?.parties;
        const externalParties = props?.externalParties;

        return {
          id: locAppStateId(dc)!,
          issuedLCRef: props?.issuedLCRef,
          beneficiary: parties?.beneficiary
            ? getIdentityDisplayNamefromMembershipSnapshot(
                dc,
                parties.beneficiary
              )
            : externalParties?.beneficiary?.legalName,
          issuingBank:
            parties?.issuer &&
            getIdentityDisplayNamefromMembershipSnapshot(dc, parties.issuer),
          amount: props?.amount,
          date
        };
      });
  } catch (error) {
    return [];
  }
});
