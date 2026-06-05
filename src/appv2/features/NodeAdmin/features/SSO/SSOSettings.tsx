import React, { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { AlertType, Box, Text, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { disableSAML } from 'src/appv2/services/sso';
import { userCurrentSelector } from 'src/appv2/modules/user';
import AuthenticationField from 'src/appv2/features/NodeAdmin/components/AuthenticationField';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import enabledStates, {
  EnabledStatesValue
} from 'src/appv2/utils/status/enabledStates';
import { useAppI18nContext } from './i18n';
import {
  isSAMLEnabledSelector,
  requestingSelector,
  samlInformationSelector,
  sendSaml,
  disabledSaml,
  SSORequest,
  SSORequestType
} from './redux';

const SSOSettings = () => {
  const t = useAppI18nContext();
  const user = useSelector(userCurrentSelector);
  const [dispatch, pending] = useAppDispatch();
  const requesting = useSelector(requestingSelector);
  const isSAMLEnabled = useSelector(isSAMLEnabledSelector);
  const samlInformation = useSelector(samlInformationSelector);

  const allowSetting = !pending && !requesting && !!samlInformation;

  const toggle = useCallback(
    (service: () => Promise<any>, request: SSORequestType) => {
      dispatch(sendSaml(service))
        .then(() => {
          toast.success({
            title: t('toast:sentForApproval', { type: request })
          });
        })
        .catch(e => {
          toast.error({ title: e.message });
        });
    },
    [dispatch, t]
  );

  const alertProps = useMemo(() => {
    if (requesting) {
      return {
        message: t('alert:requestPending', { type: requesting }),
        type: AlertType.Informational
      };
    }

    if (!samlInformation) {
      return {
        message: t('alert:configurationRequired'),
        type: AlertType.Warning
      };
    }

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requesting, samlInformation]);

  return (
    <BasePanel title={t('settings')}>
      <AuthenticationField
        label={t('contourAuthentication')}
        help={t('contourAuthenticationHelp')}
        state={enabledStates(EnabledStatesValue.enabled)}
      />
      <Box
        border="bottom"
        pad={{ bottom: 'large' }}
        margin={{ bottom: 'large' }}
      />
      <AuthenticationField
        label={t('samlSingleSignOn')}
        help={t('samlSingleSignOnHelp')}
        alert={alertProps}
        state={isSAMLEnabled}
        disabled={!allowSetting}
        disableConfirmation={{
          header: t('disableConfirmationTitle'),
          body: (
            <>
              <Text>{t('disableConfirmationDescription1')}</Text>
              <br />
              <Text>{t('disableConfirmationDescription2')}</Text>
            </>
          )
        }}
        onDisable={() => {
          toggle(
            () =>
              disableSAML().then(
                () => user?.scopedId && disabledSaml(user.scopedId)
              ),
            SSORequest.disable
          );
        }}
      />
    </BasePanel>
  );
};

export default SSOSettings;
