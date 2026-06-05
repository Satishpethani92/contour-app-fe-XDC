import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { useAppI18nContext } from '../../i18n';
import { differenceInSeconds } from 'date-fns';
import { OneModal } from '@contour/ui-templates';
import {
  Box,
  Button,
  ModalElement,
  Text
} from '@contour/ui-templates/components';
import { WarningFill } from '@contour/ui-templates/icons';

type Props = {
  onLogout: () => void;
  onExtend: () => void;
};

export const BaseSessionExpire = ({ onExtend, onLogout }: Props) => {
  const startTime = useRef(Date.now());
  const modalRef = useRef<ModalElement>();
  const DURATION = 60 * 5;
  const [secondsRemaining, setSecondsRemaining] = useState(DURATION);
  const t = useAppI18nContext();

  useEffect(() => {
    const intervalRef = setInterval(() => {
      const newRemaining =
        DURATION - differenceInSeconds(Date.now(), startTime.current);

      setSecondsRemaining(newRemaining);

      if (newRemaining <= 0) {
        onLogout();
      }
    }, 1000);

    return () => clearInterval(intervalRef);
  }, [setSecondsRemaining, DURATION, secondsRemaining, onLogout]);

  const min = '0' + Math.floor(secondsRemaining / 60);
  const sec = secondsRemaining % 60;
  const second = sec < 10 ? '0' + sec : '' + sec;
  const time = [min, second].join(':');

  const extend = () => {
    // eslint-disable-next-line @typescript-eslint/no-extra-semi
    (onExtend || (() => {}))();
    modalRef.current?.close?.();
  };
  const logout = onLogout || (() => {});
  const disableExtend = secondsRemaining <= 0;

  const modalHeader = (
    <Box pad={{ horizontal: 'medium', top: 'medium' }} direction="row">
      <WarningFill size="large" color="warningAmber" />
      <Text size="xxlarge" margin={{ left: 'xsmall' }}>
        {t('components.Common.SessionExpire.label.sessionExpiring')}
      </Text>
    </Box>
  );
  const modalBody = (
    <Box pad={{ horizontal: 'medium' }}>
      <Text>
        {t('components.Common.SessionExpire.text.sessionIsAboutToExpire')}
      </Text>
      <Text weight={600} size="xxlarge" margin={{ vertical: 'xxsmall' }}>
        {time}
      </Text>
      <Text>
        <Trans
          i18nKey="components.Common.SessionExpire.text.continueSession"
          values={{
            value: t('components.Common.SessionExpire.text.staySignedIn')
          }}
          components={{ strong: <strong /> }}
        >
          To continue your session, please select <strong>{'{{value}}'}</strong>
        </Trans>
      </Text>
    </Box>
  );
  const modalAction = (
    <Box direction="row" pad={{ horizontal: 'medium', bottom: 'medium' }}>
      <Button
        primary
        disabled={disableExtend}
        onClick={extend}
        label={t('common.button.staySignedIn')}
        margin={{ right: 'xsmall' }}
      />
      <Button onClick={logout} label={t('common.button.signOut')} />
    </Box>
  );

  return (
    <OneModal
      defaultOpen={true}
      close={false}
      containerProps={{ width: '800px' }}
      ref={modalRef}
      cancel={false}
    >
      {{
        header: modalHeader,
        body: modalBody,
        action: modalAction
      }}
    </OneModal>
  );
};

export const SessionExpire = BaseSessionExpire;
