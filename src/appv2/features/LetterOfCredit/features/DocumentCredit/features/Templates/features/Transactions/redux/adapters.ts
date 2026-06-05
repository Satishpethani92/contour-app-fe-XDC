import { createEntityAdapter } from '@reduxjs/toolkit';
import { TRecentDc } from './common';

export const transactionsAdapter = createEntityAdapter<TRecentDc>();
