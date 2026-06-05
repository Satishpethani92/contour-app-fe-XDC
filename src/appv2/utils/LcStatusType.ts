import {
  DC_ISSUANCE_RESPONSE,
  LC_STATUS
} from 'src/appv2/constant/DCApplication';
import { USER_ROLE } from 'src/appv2/constant/User';
import { Parties, Values } from 'src/types';

export type NextResponseDto = {
  isCompleted?: boolean;
  isIssued?: boolean;
  roles: Values<typeof USER_ROLE>[];
  identities: Values<Parties>[];
};
export type LCStatusType = Values<typeof LC_STATUS>;
export type LCResponseType = Values<typeof DC_ISSUANCE_RESPONSE>;
export type IssuanceResponsesType = {
  applicant?: LCResponseType;
  beneficiary?: LCResponseType;
  issuingBank?: LCResponseType;
  confirmingBank?: LCResponseType;
  availableWithBank?: LCResponseType;
  advisingBank?: LCResponseType;
  nominatedBank?: LCResponseType;
};
