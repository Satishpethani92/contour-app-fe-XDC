import React from 'react';
import { OneModal } from '@contour/ui-templates/';
import { Button, Text } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import DemandPresentationForm from '../../DemandPresentationForm';
import { useAppI18nContext } from '../../../i18n';
import { getFormDataSelector } from '../../../redux';

export default () => {
  const t = useAppI18nContext();
  const formData = useSelector(getFormDataSelector);
  return (
    <OneModal close containerProps={{ background: 'fogGrey', width: '1182px' }}>
      {{
        trigger: (
          <Button
            label={
              <Text color="brand" weight="bold">
                {t('action', { context: 'preview' })}
              </Text>
            }
            plain
          />
        ),
        body: <DemandPresentationForm preview readOnly data={formData} />
      }}
    </OneModal>
  );
};
