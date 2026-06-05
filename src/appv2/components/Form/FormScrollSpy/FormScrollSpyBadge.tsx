import React from 'react';
import { Tag } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { Nullable } from 'src/types';

export type FormScrollSpyBadgeProps = {
  limit?: number;
  validationErrors: number;
};

export const FormScrollSpyBadge = ({
  limit,
  validationErrors
}: FormScrollSpyBadgeProps) => {
  const count: Nullable<string | number> = useMemo(() => {
    if (validationErrors <= 0) {
      return null;
    }
    return limit && limit > 0 && validationErrors > limit
      ? `${limit}+`
      : validationErrors;
  }, [limit, validationErrors]);
  return count ? (
    <Tag
      width="24px"
      round
      color="text.light"
      background="errorRed"
      value={count}
    />
  ) : null;
};

export default FormScrollSpyBadge;
