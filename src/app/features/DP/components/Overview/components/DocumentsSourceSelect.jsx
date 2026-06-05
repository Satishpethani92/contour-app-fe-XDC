import React from 'react';
import { useTranslation } from 'react-i18next';

import { defaultPlaceHolder } from '../../../../../constant/Select';
import FeatureToggle from '../../../../../../appv2/featureToggle';
import { userService } from '../../../../../services';

import { FieldTitle, StyledSelect } from './Elements';

const DocumentsSourceSelect = ({
  onDocumentsSourceChange,
  value,
  disabled
}) => {
  const { t } = useTranslation();
  const options = [
    {
      value: 'CONTOUR',
      label: t(
        'features.DP.components.Overview.components.DocumentsSourceSelect.option.contour'
      )
    }
  ];
  if (FeatureToggle.BOLERO) {
    options.push({
      value: 'CONTOUR_BOLERO',
      label: t(
        'features.DP.components.Overview.components.DocumentsSourceSelect.option.contourAndBolero'
      )
    });
  }
  if (userService.hasEssDocsAccount()) {
    options.push({
      value: 'ESSDOCS',
      label: t(
        'features.DP.components.Overview.components.DocumentsSourceSelect.option.essDOCS'
      )
    });
  }

  return (
    <div>
      <FieldTitle>
        {t('features.DP.components.Overview.label.documentsSource')}
      </FieldTitle>
      <StyledSelect
        placeholder={t(defaultPlaceHolder)}
        options={options}
        value={value}
        onChange={onDocumentsSourceChange}
        isClearable={false}
        backspaceRemovesValue={false}
        disabled={disabled}
      />
    </div>
  );
};

DocumentsSourceSelect.defaultProps = {
  isClearable: false,
  backspaceRemovesValue: false
};

export default DocumentsSourceSelect;
