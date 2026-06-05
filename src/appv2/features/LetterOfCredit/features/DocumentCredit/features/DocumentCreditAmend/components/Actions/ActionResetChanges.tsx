import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Paragraph, Button } from '@contour/ui-templates/components';
import { useRef } from 'react';
import { useFormValue } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendFormActions } from '../../hooks';

const ActionResetChanges = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const { formTouched } = useFormValue();
  const { revertMode } = useAmendFormActions();

  return (
    <OneModal ref={modalRef} containerProps={{ width: '560px' }}>
      {{
        trigger: (
          <Button label={t('button:resetChanges')} disabled={!formTouched} />
        ),
        header: t('title:resetChanges'),
        body: <Paragraph fill>{t('text:resetChanges')}</Paragraph>,
        action: (
          <Button
            primary
            label={t('button:reset')}
            onClick={() => {
              revertMode(true);
              modalRef.current?.close();
            }}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionResetChanges;
