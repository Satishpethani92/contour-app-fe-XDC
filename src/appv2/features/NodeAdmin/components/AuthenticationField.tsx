import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Text,
  Button,
  ButtonExtendedProps,
  Alert,
  AlertType
} from '@contour/ui-templates/components';
import { OneModal, OneModalProps } from '@contour/ui-templates';
import { PanelButton } from 'src/appv2/components/Panel';
import StatusIndicator from 'src/appv2/components/StatusIndicator';
import { EnabledStates } from 'src/appv2/utils/status/enabledStates';

type AuthenticationFieldConfirmationProps = Pick<
  OneModalProps['children'],
  'body' | 'header' | 'trigger'
> &
  Pick<ButtonExtendedProps, 'label' | 'onClick'>;

const AuthenticationFieldConfirmation = ({
  label,
  onClick,
  ...rest
}: AuthenticationFieldConfirmationProps) => {
  const [close, setClose] = useState<() => void>();

  return (
    <OneModal
      containerProps={{ width: '560px' }}
      onOpen={closeFn => setClose(() => closeFn)}
    >
      {{
        action: (
          <Button
            primary
            label={label}
            onClick={event => {
              onClick?.(event);
              close?.();
            }}
          />
        ),
        ...rest
      }}
    </OneModal>
  );
};

type AuthenticationFieldButtonProps = Pick<
  ButtonExtendedProps,
  'label' | 'disabled' | 'onClick'
> & {
  confirmation?: Pick<AuthenticationFieldConfirmationProps, 'header' | 'body'>;
};

const AuthenticationFieldButton = ({
  confirmation,
  ...rest
}: AuthenticationFieldButtonProps) => {
  const Action = useMemo(() => {
    let trigger = <PanelButton {...rest} />;

    if (confirmation) {
      trigger = (
        <AuthenticationFieldConfirmation
          trigger={trigger}
          label={rest.label}
          onClick={rest.onClick}
          {...confirmation}
        />
      );
    }

    // enable confirmation

    return trigger;
  }, [confirmation, rest]);

  return Action;
};

export type AuthenticationFieldAlertProps = {
  title?: string;
  message: string;
  type: (typeof AlertType)[keyof typeof AlertType];
};

type AuthenticationFieldProps = {
  label: string;
  state: EnabledStates;
  help: string;
  disabled?: boolean;
  disableConfirmation?: Pick<
    AuthenticationFieldConfirmationProps,
    'header' | 'body'
  >;
  alert?: AuthenticationFieldAlertProps;
  onEnable?: () => void;
  onDisable?: () => void;
};

const AuthenticationField = ({
  label,
  help,
  state,
  disabled,
  disableConfirmation,
  alert,
  onEnable,
  onDisable
}: AuthenticationFieldProps) => {
  const { t } = useTranslation();

  return (
    <Box gap="large">
      {alert && <Alert {...alert} />}
      <Box gap="xsmall">
        <Box direction="row" justify="between">
          <Text size="medium" weight="bold">
            {label}
          </Text>
          {onDisable && state.enabled && (
            <AuthenticationFieldButton
              {...{
                label: t('common.button.disable'),
                disabled,
                onClick: onDisable,
                confirmation: disableConfirmation
              }}
            />
          )}
          {onEnable && state.disabled && (
            <AuthenticationFieldButton
              {...{
                label: t('common.button.enable'),
                disabled,
                onClick: onEnable
              }}
            />
          )}
        </Box>
        <StatusIndicator state={state} type="enabled" />
        <Text color="dark-3">{help}</Text>
      </Box>
    </Box>
  );
};

AuthenticationField.defaultProps = {
  disabled: undefined,
  disableConfirmation: undefined,
  alert: undefined,
  onEnable: undefined,
  onDisable: undefined
};

export default AuthenticationField;
