import React from 'react';
import { OneLoader } from '@contour/ui-templates';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { useLocInitialise } from 'src/appv2/features/LetterOfCredit/hooks';
import DemandPresentationBeneficiarySubmitModal from './DemandPresentationBeneficiarySubmitModal';
import DemandPresentationReviewingBankSubmitModal from './DemandPresentationReviewingBankSubmitModal';
import { AppI18nProvider, translations } from './i18n';
import modules, { IDENTIFIER, initialiseFromLoc } from './redux';
import DemandPresentationRoutes from './routes';
import { LowerPartyModal } from '../DocumentCredit/components/Modal';

const DemandPresentation = () => {
  const pending = useLocInitialise(initialiseFromLoc());
  return (
    <OneLoader full loading={pending}>
      <DemandPresentationRoutes />
      <DemandPresentationBeneficiarySubmitModal />
      <DemandPresentationReviewingBankSubmitModal />
      <LowerPartyModal />
    </OneLoader>
  );
};

export default () => (
  <DynamicModuleLoader modules={modules}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <DemandPresentation />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
