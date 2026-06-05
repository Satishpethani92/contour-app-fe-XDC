import React, { useEffect } from 'react';
import { Text } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useSelector } from 'react-redux';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { MFASettingsStatus } from 'src/types';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import { OneLoader } from '@contour/ui-templates';
import NotePanel from 'src/appv2/features/NodeAdmin/components/NotePanel';
import { translations, AppI18nProvider, useAppI18nContext } from './i18n';
import MFASetting from './MFASetting';
import MFAModule from './redux/module';
import { statusSelector } from './redux/selector';
import { fetchMfaSetUserAccess, IDENTIFIER } from './redux';

const MFA = () => {
  const mt = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const status: MFASettingsStatus | null = useSelector(statusSelector);

  useEffect(() => {
    dispatch(fetchMfaSetUserAccess());
  }, [dispatch]);

  return (
    <MainTwoColumnLayout title={mt('mfa.headerWithAbbreviation')}>
      {{
        left: (
          <OneLoader
            full
            loading={pending}
            fallback={() => !status && <Text>No Mfa data</Text>}
          >
            <MFASetting />
          </OneLoader>
        ),
        right: (
          <NotePanel title={mt('mfa.needToKnow')}>
            <Text>{mt('mfa.needToKnow.about')}</Text>
            <Text>{mt('mfa.needToKnow.onceEnabled')}</Text>
          </NotePanel>
        )
      }}
    </MainTwoColumnLayout>
  );
};

export default () => (
  <DynamicModuleLoader modules={[MFAModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <MFA />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
