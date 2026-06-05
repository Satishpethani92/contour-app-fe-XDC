import React, { PropsWithChildren, useRef } from 'react';
import { OneHeading, OneLoader, OneModal } from '@contour/ui-templates';
import {
  Box,
  Button,
  ButtonExtendedProps,
  ModalElement,
  Text
} from '@contour/ui-templates/components';
import styled from 'styled-components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { useAppI18nContext } from '../i18n';

const StyledButton = styled(Button)`
  border-width: 0;
`;

type ActionsModalProps = {
  title: string;
  subtitle?: string;
  triggerProps: Omit<ButtonExtendedProps, 'onClick'> & {
    onClick?: (action: () => void) => void;
  };
  actionProps: Omit<ButtonExtendedProps, 'onClick'> & {
    onClick: () => void;
    onClose?: () => void;
  };
  loading?: boolean;
};

const ActionsModal = ({
  title,
  subtitle,
  triggerProps,
  actionProps,
  children,
  loading = false
}: PropsWithChildren<ActionsModalProps>) => {
  const ref = useRef<ModalElement>();
  const t = useAppI18nContext();
  const [bnoIsUnreachable] = useBNOCacheAlert();

  const { onClick: triggerClick, disabled } = triggerProps;

  const { onClick: actionClick, onClose, color } = actionProps;

  return (
    <OneLoader loading={loading} size="small">
      <Button
        {...triggerProps}
        disabled={bnoIsUnreachable || disabled}
        onClick={() => {
          if (triggerClick) {
            triggerClick(() => {
              ref.current?.open();
            });
          } else {
            ref.current?.open();
          }
        }}
      />
      <OneModal
        cancel={{ label: t('common.button.cancel') }}
        containerProps={{ width: '560px' }}
        ref={ref}
        onClose={onClose}
      >
        {{
          header: (
            <Box>
              <OneHeading
                level={2}
                margin={{
                  bottom: 'medium'
                }}
              >
                {title}
              </OneHeading>
              <Text>{subtitle}</Text>
            </Box>
          ),
          action: (
            <StyledButton
              {...actionProps}
              primary
              hoverIndicator={{
                color,
                opacity: 'medium'
              }}
              onClick={() => {
                actionClick();
                ref.current?.close();
              }}
            />
          ),
          body: children
        }}
      </OneModal>
    </OneLoader>
  );
};

export default ActionsModal;
