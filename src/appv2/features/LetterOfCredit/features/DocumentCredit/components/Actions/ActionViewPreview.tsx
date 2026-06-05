import React from 'react';
import { OneModal } from '@contour/ui-templates';
import { Button, Text } from '@contour/ui-templates/components';
import { useFormValue } from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import DocumentCreditForm from '../DocumentCreditForm';

const ActionViewPreview = () => {
  const t = useAppI18nContext();
  const { formValue } = useFormValue();

  return (
    <OneModal
      close
      containerProps={{ background: 'fogGrey', width: { min: '1088px' } }}
    >
      {{
        trigger: (
          <Button
            label={
              <Text color="brand" weight="bold">
                {t('button:viewPreview')}
              </Text>
            }
            plain
          />
        ),
        body: <DocumentCreditForm preview value={formValue} />
      }}
    </OneModal>
  );
};

export default ActionViewPreview;
