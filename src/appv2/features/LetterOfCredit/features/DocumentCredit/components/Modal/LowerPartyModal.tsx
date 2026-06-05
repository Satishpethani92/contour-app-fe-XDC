import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Box, Button, Paragraph, Text } from '@contour/ui-templates/components';
import { WarningFill } from '@contour/ui-templates/icons';
import { useEffect, useRef } from 'react';
import { useAppI18nContext } from '../../i18n';
import { useSelector } from 'react-redux';
import { modalPropsSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { UserParty } from 'src/types';

export default () => {
  const ref = useRef<OneModalElement>();
  const t = useAppI18nContext();
  const incompatibleVersionModalProps = useSelector(modalPropsSelector);
  let header: string, body: string;

  if (incompatibleVersionModalProps?.parties[0] === UserParty.applicant) {
    header = t('alert_applicantOnLowerVersionHeading');
    body = t('alert_applicantOnLowerVersionBody');
  } else {
    const modalPartiesUI = incompatibleVersionModalProps?.parties.reduce(
      (acc, c, i, a) => {
        if (i === 0) return c;

        if (i === a.length - 1) return `${acc} & ${c}`;

        return `${acc}, ${c}`;
      },
      ''
    );

    header = t('alert_partyOnLowerVersionHeading', {
      parties: modalPartiesUI
    });
    body = t('alert_partyOnLowerVersionBody', {
      parties: modalPartiesUI
    });
  }

  useEffect(() => {
    if (!!incompatibleVersionModalProps) ref.current?.open();
  }, [incompatibleVersionModalProps]);

  return (
    <OneModal containerProps={{ width: '560px' }} ref={ref} cancel={false}>
      {{
        header: (
          <Box pad={{ horizontal: 'small' }} direction="column">
            <Box pad={{ bottom: 'small' }}>
              <WarningFill size="large" color="warningAmber" />
            </Box>
            <Text size="xxlarge">{header}</Text>
          </Box>
        ),
        body: (
          <Box pad={{ horizontal: 'small' }}>
            <Paragraph fill>{body}</Paragraph>
          </Box>
        ),
        action: (
          <Box pad={{ horizontal: 'small', bottom: 'small' }}>
            <Button
              label={t('button:backToPage')}
              onClick={() => {
                ref.current?.close();
              }}
            />
          </Box>
        )
      }}
    </OneModal>
  );
};
