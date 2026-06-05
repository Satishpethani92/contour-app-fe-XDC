import React from 'react';
import { useMemo } from 'react';
import { Button } from '@contour/ui-templates/components';
import { ArrowBack, Close } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../i18n';
import { useFormStatus } from '../hooks';

type DocumentCreditNavProps = {
  onClick: () => void;
};

const DocumentCreditNav = (props: DocumentCreditNavProps) => {
  const t = useAppI18nContext();
  const { isNewApplication, isEditMode } = useFormStatus();

  const buttonProps = useMemo(
    () =>
      isNewApplication || isEditMode
        ? { icon: <Close />, label: t('button:close') }
        : { icon: <ArrowBack />, label: t('button:overview') },
    [isNewApplication, isEditMode, t]
  );

  return <Button plain {...buttonProps} {...props} />;
};

export default DocumentCreditNav;
