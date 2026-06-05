/* eslint-disable react-hooks/exhaustive-deps */

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Input from '../../../../../components/Form/common/Input';

const EssDocsSurrenderInstructionsInput = props => {
  const { metaData, value = {}, id = metaData.name, onChange } = props;
  const { t } = useTranslation();

  const handleDeliveryAtChange = useCallback(
    e =>
      onChange({
        deliveryAt: e,
        additionalDischargeDetails: value.additionalDischargeDetails
      }),
    [onChange]
  );
  const handleAdditionalDischargeDetailsChange = useCallback(
    e =>
      onChange({
        deliveryAt: value.deliveryAt,
        additionalDischargeDetails: e
      }),
    [onChange]
  );

  return (
    <div>
      <StyledGridRow>
        <div className="flex">
          <div className="lc-form-label flex-1">
            {t(
              'features.DP.EssDocs.components.EssDocsSurrenderInstructionsInput.label.deliveryAt'
            )}
          </div>
        </div>
        <StyledInput
          {...props}
          id={`${id}_deliveryAt`}
          maxLength={49}
          value={value.deliveryAt}
          onChange={handleDeliveryAtChange}
        />
      </StyledGridRow>

      <StyledGridRow>
        <div className="flex">
          <div className="lc-form-label flex-1">
            {t(
              'features.DP.EssDocs.components.EssDocsSurrenderInstructionsInput.label.additionalDischarge'
            )}
          </div>
        </div>
        <StyledInput
          {...props}
          id={`${id}_additionalDischargeDetails`}
          maxLength={49}
          value={value.additionalDischargeDetails}
          onChange={handleAdditionalDischargeDetailsChange}
        />
      </StyledGridRow>

      <SurrenderWarning>
        {t(
          'features.DP.EssDocs.components.EssDocsSurrenderInstructionsInput.text.warning'
        )}
      </SurrenderWarning>
    </div>
  );
};

const StyledGridRow = styled.div`
  :not(:last-child) {
    margin-bottom: 16px;
  }
`;

const SurrenderWarning = styled(StyledGridRow)`
  margin-top: 32px;
  font-size: 12px;
  line-height: 1.33;
  color: #757575;
`;

const StyledInput = styled(Input)`
  width: 100%;
`;

export default EssDocsSurrenderInstructionsInput;
