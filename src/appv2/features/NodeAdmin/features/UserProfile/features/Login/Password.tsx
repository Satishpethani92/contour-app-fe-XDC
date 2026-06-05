import React, { useCallback, useState } from 'react';
import Panel from 'src/appv2/components/Panel';
import UpdatePassword from 'src/appv2/features/Login/components/UpdatePassword';
import {
  Button,
  Text,
  Box,
  toast,
  Alert
} from '@contour/ui-templates/components';
import { useAppI18nContext } from './i18n';
import { useCurrentUserScope } from '../../../Admins/hooks';

const Password = () => {
  const [edit, setEdit] = useState(false);
  const mt = useAppI18nContext();
  const { LDAP } = useCurrentUserScope();

  const onSuccess = useCallback(() => {
    setEdit(false);
    toast.success({
      title: mt('passwordSuccessMessage')
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Panel containerProps={{ pad: 'large', gap: 'large' }}>
      {LDAP && (
        <Alert
          margin={{ bottom: 'medium' }}
          type="warning"
          message={mt('notAllowedToChangePassword')}
        />
      )}
      <Box direction="row" justify="between">
        <Text weight="bold">{mt('password')} </Text>
        <Button disabled={LDAP} onClick={() => setEdit(!edit)} plain>
          <Text color="brand" weight="bold">
            {edit ? mt('cancel') : mt('update')}
          </Text>
        </Button>
      </Box>
      {edit && !LDAP && (
        <Box margin={{ top: 'large' }}>
          <UpdatePassword onSuccess={onSuccess} />
        </Box>
      )}
    </Panel>
  );
};

export default Password;
