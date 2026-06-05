import { Values } from 'src/types';

export type DemandPresentationFormData = Record<string, any>;

export const BankCharges = {
  Add: 'ToBeAdded',
  Deduct: 'ToBeDeducted'
};

export type BankChargesType = Values<typeof BankCharges>;
