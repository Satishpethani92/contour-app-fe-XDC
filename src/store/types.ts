import { AnyAction, ThunkAction } from '@reduxjs/toolkit';

export type AppThunkAction<T = void, U = unknown, V = unknown> = ThunkAction<
  T,
  U,
  V,
  AnyAction
>;
