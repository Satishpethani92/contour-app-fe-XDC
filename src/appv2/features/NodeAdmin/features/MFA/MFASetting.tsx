import React, { useCallback, useMemo } from 'react';
import { Box, toast } from '@contour/ui-templates/components';
import { enableMFA, disableMFA } from 'src/appv2/services/mfa';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import AuthenticationField, {
  AuthenticationFieldAlertProps
} from 'src/appv2/features/NodeAdmin/components/AuthenticationField';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from './i18n';
import { hasAlert } from './utils/common';
import { getAlertMessageI18n } from './utils/i18n';
import {
  accessSelector,
  disabledSelector,
  isMfaEnabledSelector,
  proposedSelector
} from './redux/selector';
import MFAApproverPanel from './MFAApproverPanel';
import { sendMfa } from './redux';

const MFASetting = () => {
  const proposed = useSelector(proposedSelector);
  const access = useSelector(accessSelector);
  const isMFAEnabled = useSelector(isMfaEnabledSelector);
  const disabled = useSelector(disabledSelector);
  const [dispatch] = useAppDispatch();

  const mt = useAppI18nContext();

  const alertProps: AuthenticationFieldAlertProps = useMemo(
    () => ({
      type: 'info',
      message: getAlertMessageI18n(mt, proposed)
    }),
    [mt, proposed]
  );

  const enableDisable = useCallback(
    (service: () => Promise<any>, toastMessage: string) => {
      dispatch(sendMfa(service))
        .then(() => {
          toast.success({
            title: toastMessage
          });
        })
        .catch(e => {
          toast.error({ title: e.message });
        });
    },
    [dispatch]
  );

  return (
    <Box gap="medium">
      <MFAApproverPanel />
      <BasePanel title={mt('settings')}>
        <AuthenticationField
          label={mt('mfa.headerWithoutAbbreviation')}
          help={mt('mfa.enablingMfaMessage')}
          state={isMFAEnabled}
          disabled={disabled}
          alert={hasAlert(access, proposed) ? alertProps : undefined}
          onEnable={() => enableDisable(() => enableMFA(), mt('toast:enable'))}
          onDisable={() =>
            enableDisable(() => disableMFA(), mt('toast:disable'))
          }
        />
      </BasePanel>
    </Box>
  );
};

export default MFASetting;
