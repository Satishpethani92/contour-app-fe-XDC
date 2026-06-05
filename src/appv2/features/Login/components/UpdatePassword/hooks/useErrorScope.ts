import { useMemo } from 'react';
import { ValidationErrorKey } from '../enums';

export enum ErrorScope {
  currentPassword = 'current-password',
  password = 'password',
  confirmedPassword = 'confirmed-password',
  others = 'others'
}

// Order the keys by priority
const scopeMap: { [key in ErrorScope]?: ValidationErrorKey[] } = {
  [ErrorScope.currentPassword]: [ValidationErrorKey.noCurrentPassword],
  [ErrorScope.password]: [
    ValidationErrorKey.invalidPassword,
    ValidationErrorKey.noPassword
  ],
  [ErrorScope.confirmedPassword]: [ValidationErrorKey.mismatchPassword]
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
