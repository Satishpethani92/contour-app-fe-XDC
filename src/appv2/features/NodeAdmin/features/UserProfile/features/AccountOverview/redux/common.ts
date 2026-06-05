export const IDENTIFIER = 'AccountOverview';

export type AccountOverviewSliceState = {
  [IDENTIFIER]: AccountOverviewState;
};

export type AccountOverviewState = {
  lastLogggedIn: number | null;
};
