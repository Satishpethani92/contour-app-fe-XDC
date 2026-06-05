import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { OneLoader } from '@contour/ui-templates';
import { Text } from '@contour/ui-templates/components';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import NotePanel from 'src/appv2/features/NodeAdmin/components/NotePanel';
import { useAppDispatch } from 'src/store';
import { AppI18nProvider, translations, useAppI18nContext } from './i18n';
import SSOModule, { fetchSaml, IDENTIFIER, samlSelector } from './redux';
import SSOSettings from './SSOSettings';
import SSOSPMetadata from './SSOSPMetadata';
import SSOsaml from './SSOsaml';
import SSORequestAction from './SSORequestAction';

const SSO = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const saml = useSelector(samlSelector);

  useEffect(() => {
    dispatch(fetchSaml());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <MainTwoColumnLayout title={t('title')}>
        {{
          left: (
            <OneLoader
              full
              loading={pending}
              fallback={() => !saml && <Text>{t('noSamlData')}</Text>}
            >
              <SSORequestAction />
              <SSOSettings />
              <SSOSPMetadata />
              <SSOsaml />
            </OneLoader>
          ),
          right: (
            <NotePanel title={t('noteTitle')}>
              <Text>{t('noteDescription')}</Text>
            </NotePanel>
          )
        }}
      </MainTwoColumnLayout>
    </AppI18nProvider>
  );
};

export default () => (
  <DynamicModuleLoader modules={[SSOModule]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <SSO />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
