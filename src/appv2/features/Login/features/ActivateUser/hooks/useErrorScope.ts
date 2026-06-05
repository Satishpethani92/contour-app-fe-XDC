/* 
  TODO 
  this is actually very similar to the hook used in Login/features/ResetPassword
  these hooks uses the i18n key as the error key so we can/should abstract these to a common hook
*/

import { useMemo } from 'react';
import { ValidationError } from '../utils';

export enum ErrorScope {
  fullname = 'fullname',
  password = 'password',
  confirmedPassword = 'confirmed-password',
  others = 'others'
}

const scopeMap: { [key in ErrorScope]?: ValidationError[] } = {
  [ErrorScope.fullname]: [
    ValidationError.fullnameInvalid,
    ValidationError.fullnameMissing
  ],
  [ErrorScope.password]: [
    ValidationError.passwordMissing,
    ValidationError.passwordInvalid
  ],
  [ErrorScope.confirmedPassword]: [ValidationError.passwordMismatch]
};

export const useErrorScope = (errorKey?: string) =>
  useMemo(() => {
    if (!errorKey) {
      return null;
    }

    const scope = Object.entries(scopeMap)
      .map(([key, list]) =>
        (list as string[]).includes(errorKey) ? (key as ErrorScope) : null
      )
      .reduce(
        (currentScope, validationScope) => currentScope || validationScope,
        null as ErrorScope | null
      );

    return scope || ErrorScope.others;
  }, [errorKey]);
