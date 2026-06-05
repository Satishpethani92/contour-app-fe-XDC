import React from 'react';
import { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { OneHeading, OneModal, OneModalElement } from '@contour/ui-templates';
import { Box, Button, Select, Text } from '@contour/ui-templates/components';
import { Compose } from '@contour/ui-templates/icons';
import { useAppDispatch } from 'src/store';
import { TypesOfMessages } from 'src/types';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import {
  presentationsSelector,
  amendmentsSelector,
  isLocDraftProgressSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useAppI18nContext } from './i18n';
import { generateVersionOptions, VersionOption } from './utils/format';
import {
  isComposeMessageModeSelector,
  setComposeMessage,
  setSelectedThreadId
} from './redux';
import { colors } from 'src/app/ui/components/Variables';

const ComposeModal = () => {
  const t = useAppI18nContext();
  const presentations = useSelector(presentationsSelector);
  const amendments = useSelector(amendmentsSelector);
  const modalRef = useRef<OneModalElement>(null);
  const [version, setVersion] = useState<VersionOption>();

  const isLocDraftProgress = useSelector(isLocDraftProgressSelector);
  const isComposeMessageMode = useSelector(isComposeMessageModeSelector);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const [bnoIsUnreachable] = useBNOCacheAlert();

  const isComposeButtonDisabled: boolean = useMemo(
    () =>
      bnoIsUnreachable || isLocDraftProgress || isComposeMessageMode || !maker,
    [bnoIsUnreachable, isComposeMessageMode, isLocDraftProgress, maker]
  );

  const [dispatch] = useAppDispatch();
  const mt = useAppI18nContext();

  const options = generateVersionOptions(
    presentations,
    amendments.length > 0,
    mt
  );

  const onSubmit = () => {
    dispatch(
      setComposeMessage({
        versionType: version?.type,
        versionLabel: version?.shortLabel || version?.label,
        dpLinId:
          version?.type === TypesOfMessages.DEMAND_PRESENTATION
            ? version?.id
            : undefined,
        dpLocRef:
          version?.type === TypesOfMessages.DEMAND_PRESENTATION
            ? version?.dpLocRef
            : undefined
      })
    );
    dispatch(setSelectedThreadId(null));
    setVersion(undefined);
    modalRef.current?.close();
  };

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ label: t('common.button.cancel') }}
    >
      {{
        trigger: (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Button
              primary
              label={mt('composeModal', {
                context: 'title'
              })}
              icon={<Compose />}
              size="small"
              margin={{ top: 'small' }}
              style={
                isComposeButtonDisabled && !isComposeMessageMode
                  ? { width: '68%' }
                  : {}
              }
              disabled={isComposeButtonDisabled}
            />
            {isComposeButtonDisabled && !isComposeMessageMode && (
              <Text
                size="xsmall"
                margin={{ top: '6px' }}
                color={colors.steelGray}
              >
                Cannot send message: The DC is in draft, please complete the
                internal approval process first.
              </Text>
            )}
          </div>
        ),
        header: (
          <Box>
            <OneHeading
              level={2}
              margin={{
                bottom: 'medium'
              }}
            >
              {mt('composeModal', {
                context: 'title'
              })}
            </OneHeading>
            <Text>
              {mt('composeModal', {
                context: 'subtitle'
              })}
            </Text>
          </Box>
        ),
        body: (
          <Select
            value={version}
            options={options}
            valueKey="id"
            labelKey="label"
            placeholder={mt('selectPlaceholder')}
            onChange={({ option }) => {
              setVersion(option);
            }}
          />
        ),
        action: (
          <Button
            primary
            label={t('compose')}
            onClick={onSubmit}
            disabled={!version}
          />
        )
      }}
    </OneModal>
  );
};

export default ComposeModal;
