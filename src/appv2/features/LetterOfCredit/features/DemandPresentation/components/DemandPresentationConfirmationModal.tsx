import React from 'react';
import {
  OneHeading,
  OneModalElement,
  OneModal,
  OneModalProps
} from '@contour/ui-templates';
import {
  Box,
  Button,
  ButtonProps,
  Text
} from '@contour/ui-templates/components';
import { PropsWithChildren, useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { useAppI18nContext } from '../i18n';

export type DemandPresentationConfirmationModalProps = PropsWithChildren<
  Omit<OneModalProps, 'children' | 'onClick'> & {
    actionContext: string;
    confirmColor?: string;
    disabled?: boolean;
    hideTrigger?: boolean;
    triggerProps?: ButtonProps;
    noText?: boolean;
    onClick?: (preventClose?: () => void) => void;
    primaryAction?: boolean;
    textParams?: Record<string, string | undefined>;
    titleContext?: string;
  }
>;

const DemandPresentationConfirmationModal = ({
  actionContext,
  children,
  confirmColor,
  disabled,
  hideTrigger,
  triggerProps,
  noText,
  onClick,
  primaryAction,
  textParams,
  titleContext,
  containerProps: containerPropsProp,
  ...props
}: DemandPresentationConfirmationModalProps) => {
  const modalRef = useRef<OneModalElement>(null);
  const handleClick = useCallback(() => {
    let keepOpen = false;
    onClick?.(() => {
      keepOpen = true;
    });
    !keepOpen && modalRef.current?.close?.();
  }, [onClick]);
  const containerProps = useMemo(
    () => ({ width: { min: '560px' }, ...containerPropsProp }),
    [containerPropsProp]
  );
  const t = useAppI18nContext();
  const body = useMemo(() => {
    let content = (
      <Text>
        <Trans
          t={t}
          i18nKey="modalText"
          context={actionContext}
          values={textParams}
        />
      </Text>
    );
    if (children) {
      content = noText ? (
        <>{children}</>
      ) : (
        <Box gap="large">
          {content}
          {children}
        </Box>
      );
    }
    return content;
  }, [actionContext, children, noText, t, textParams]);

  return (
    <OneModal close containerProps={containerProps} {...props} ref={modalRef}>
      {{
        action: (
          <Button
            color={confirmColor}
            disabled={disabled}
            label={t('confirm', { context: actionContext })}
            onClick={handleClick}
            primary
          />
        ),
        header: (
          <OneHeading level={3}>
            <Trans
              t={t}
              i18nKey="modalTitle"
              context={titleContext ?? actionContext}
              values={textParams}
            />
          </OneHeading>
        ),
        body,
        trigger: !hideTrigger ? (
          <Button
            disabled={disabled}
            label={t('action', { context: actionContext })}
            primary={primaryAction}
            {...triggerProps}
          />
        ) : undefined
      }}
    </OneModal>
  );
};

export default DemandPresentationConfirmationModal;
