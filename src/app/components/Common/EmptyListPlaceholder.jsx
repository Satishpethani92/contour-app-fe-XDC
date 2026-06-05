import React from 'react';
import { useTranslation } from 'react-i18next';

const EmptyListPlaceholder = ({
  typeI18nKey = 'common.label.records',
  className
}) => {
  const { t } = useTranslation();
  return (
    <div className={`has-padding ${className}`}>
      <div className="mx-auto my-auto">
        {t('common.text.noTypeFound', { type: t(typeI18nKey) })}
      </div>
    </div>
  );
};

export default EmptyListPlaceholder;
