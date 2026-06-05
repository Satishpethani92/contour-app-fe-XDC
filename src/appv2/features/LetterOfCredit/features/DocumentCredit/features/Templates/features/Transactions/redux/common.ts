import { EntityState } from '@reduxjs/toolkit';

export const IDENTIFIER = 'Template.Transactions';

export type TRecentDc = {
  id?: string;
  issuedLCRef?: string | null;
  beneficiary?: string | null;
  issuingBank?: string | null;
  amount?: string;
  date?: string;
};

type TransactionsState = {
  recentDcs: EntityState<TRecentDc>;
};

export type TransactionsSliceState = {
  [IDENTIFIER]: TransactionsState;
};
