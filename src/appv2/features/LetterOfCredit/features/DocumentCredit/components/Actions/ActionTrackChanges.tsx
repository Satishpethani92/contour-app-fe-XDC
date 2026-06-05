import React from 'react';
import { CheckBox } from '@contour/ui-templates/components';
import { useAppI18nContext } from '../../i18n';
import { useFormValue } from '../../hooks';
import { useEffect } from 'react';

const ActionTrackChanges = () => {
  const t = useAppI18nContext();
  const { formValueDefault, formTracked, setFormTracked } = useFormValue();

  useEffect(() => {
    !!formValueDefault && setFormTracked(true);
    return () => {
      setFormTracked(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValueDefault]);

  return formValueDefault ? (
    <CheckBox
      toggle
      label={t('button:trackChanges')}
      checked={formTracked}
      onChange={event => {
        setFormTracked(event.target.checked);
      }}
    />
  ) : null;
};

export default ActionTrackChanges;
