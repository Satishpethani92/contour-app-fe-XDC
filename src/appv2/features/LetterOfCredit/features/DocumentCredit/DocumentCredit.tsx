import React from 'react';
import { OneLoader } from '@contour/ui-templates';
import { useMemo, useState } from 'react';
import { DynamicModuleLoader } from 'redux-dynamic-modules';

import { useLocInitialise } from 'src/appv2/features/LetterOfCredit/hooks';
import { IDENTIFIER as LOCIDENTIFIER } from 'src/appv2/features/LetterOfCredit/redux';
import { LowerPartyModal } from './components/Modal';
import { DocumentCreditContext, DocumentCreditContextType } from './context';
import { AppI18nProvider, translations } from './i18n';
import { IDENTIFIER, documentCreditModule, initialiseFromLoc } from './redux';
import Routes from './routes';

const DocumentCredit = () => {
  const pending = useLocInitialise(initialiseFromLoc());
  const [context, setContext] = useState<DocumentCreditContextType>({});

  const documentCreditContext = useMemo(
    () => ({ ...context, setContext }),
    [context]
  );

  return (
    <OneLoader loading={pending} full>
      <DocumentCreditContext.Provider value={documentCreditContext}>
        <Routes />
        <LowerPartyModal />
      </DocumentCreditContext.Provider>
    </OneLoader>
  );
};

export default () => (
  <DynamicModuleLoader modules={documentCreditModule}>
    <AppI18nProvider
      namespace={IDENTIFIER}
      resources={translations}
      fallbackNs={[LOCIDENTIFIER]}
    >
      <DocumentCredit />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
