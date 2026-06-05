import React from 'react';
import { useRef } from 'react';
import { Box, Button, Text } from '@contour/ui-templates/components';
import { WarningFill } from '@contour/ui-templates/icons';
import { OneModal } from '@contour/ui-templates';
import { OneHeading, OneModalElement } from '@contour/ui-templates/one';
import { useAppI18nContext } from '../../i18n';
import { AddUserButton } from './components';

const AdminLDAPAddUser = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();

  return (
    <OneModal
      ref={modalRef}
      // TODO allow actionless (w. cancel) modal, update padding style of template component
      cancel={false}
      containerProps={{ width: '560px' }}
    >
      {{
        trigger: <AddUserButton />,
        header: (
          <Box gap="medium" pad={{ horizontal: 'small' }}>
            <WarningFill size="large" color="warningAmber" />
            <OneHeading level={3}>
              {t('modal:addAdminUsers', { context: 'noPermission' })}
            </OneHeading>
          </Box>
        ),
        body: (
          <Box pad={{ horizontal: 'small' }}>
            <Text>
              {t('modal:addAdminUsersText', { context: 'noPermission' })}
            </Text>
          </Box>
        ),
        action: (
          <Button
            margin={{ left: 'small', bottom: 'small' }}
            label={t('modal:cancel', { context: 'noPermission' })}
            onClick={() => {
              modalRef.current?.close();
            }}
          />
        )
      }}
    </OneModal>
  );
};

export default AdminLDAPAddUser;
