import React, { useCallback, useContext } from 'react';
import {
  renderIntoContainer,
  unmountRoot
} from 'src/app/utils/react18RootManager';
import { useTranslation } from 'react-i18next';

import FormLink from '../../../../../components/Form/common/FormLink';
import BoleroSaveDraftModal from '../BoleroSaveDraftModal';

import { BoleroFormContext } from './BoleroForm';

const BoleroManagementLink = props => {
  const { t } = useTranslation();
  const { disabled } = props;

  const { saveDraft, discardDraft } = useContext(BoleroFormContext);

  const createModal = useCallback(() => {
    const onClose = () => unmountRoot(document.getElementById('overlap'));

    renderIntoContainer(
      <BoleroSaveDraftModal
        onClose={onClose}
        onSave={saveDraft}
        onDiscard={discardDraft}
      />,
      document.getElementById('overlap')
    );
  }, [saveDraft, discardDraft]);

  return (
    !disabled && (
      <FormLink type="button" onClick={createModal}>
        {t(
          'features.DP.components.Bolero.form.BoleroManagementLink.label.manageBoleroEBL'
        )}
      </FormLink>
    )
  );
};

export default BoleroManagementLink;
