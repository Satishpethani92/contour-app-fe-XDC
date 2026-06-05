import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Box, Button, Text } from '@contour/ui-templates/components';
import useQuery, { QueryKey } from 'src/appv2/hooks/useQuery';
import { useSessionExpired } from './hooks';

const LoginSessionExpiredModal = () => {
  const { t } = useTranslation();
  const [, setMsgIdQuery] = useQuery(QueryKey.msgId);
  const modalRef = useRef<OneModalElement>();
  const sessionExpired = useSessionExpired();

  return sessionExpired ? (
    <OneModal ref={modalRef} defaultOpen cancel={false}>
      {{
        header: t('features.Public.SessionExpiredModal.text.sessionEnd'),
        body: (
          <Box gap="small">
            <Text>
              {t('features.Public.SessionExpiredModal.text.sessionExpired')}
            </Text>
          </Box>
        ),
        action: (
          <Button
            label={t('common.button.ok')}
            primary
            onClick={() => {
              modalRef.current?.close?.();
              setMsgIdQuery();
            }}
          />
        )
      }}
    </OneModal>
  ) : null;
};

export default LoginSessionExpiredModal;
