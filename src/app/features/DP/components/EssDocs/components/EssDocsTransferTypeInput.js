/* eslint-disable react-hooks/exhaustive-deps */

import React, { useCallback, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import BaseSelect from '../../../../../components/Form/common/BaseSelect';
import { GridColumn, GridRow } from '../../../../../components/Grid';
import { ESS_DOCS_TRANSFER_TYPE } from '../../../../../constant/EssDocs';
import { defaultPlaceHolder } from '../../../../../constant/Select';
import { nameParser } from '../../../../../pipes';

import { EssDocsFormContext } from './EssDocsForm';

/**
 * Allow user to input transfer type for essDocs,
 * in form of
 * {
 *     type: ESS_DOCS_TRANSFER_TYPE,
 *     endorsee?: X.500 name
 * }
 */
const EssDocsTransferTypeInput = props => {
  const {
    metaData,
    value = {},
    disabled,
    id = metaData.name,
    onChange
  } = props;

  const { t } = useTranslation();
  const { forwardParties = [] } = useContext(EssDocsFormContext);
  const options = forwardParties.map(party => ({
    value: party,
    label: nameParser.beautify(party)
  }));

  const selectedOption =
    options.find(it => it.value === value.endorsee) ||
    (value.endorsee
      ? { label: nameParser.beautify(value.endorsee), value: value.endorsee }
      : value.endorsee);

  const handleTypeChange = useCallback(
    e => onChange({ type: e.target.value }),
    [onChange]
  );
  const handleEndorseeChange = useCallback(
    endorseeInput =>
      onChange({
        type: value.type,
        endorsee: endorseeInput
      }),
    [onChange]
  );

  return (
    <>
      <RadioContainer>
        <input
          type="radio"
          id={`${id}_type_${ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT}`}
          name={metaData.name}
          value={ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT}
          checked={value.type === ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT}
          onChange={handleTypeChange}
          disabled={disabled}
        />
        <StyledLabel
          htmlFor={`${id}_type_${ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT}`}
        >
          {t(
            'features.DP.EssDocs.components.EssDocsTransferTypeInput.text.blankEndorsementDescription'
          )}
        </StyledLabel>
      </RadioContainer>

      <RadioContainer>
        <input
          type="radio"
          id={`${id}_type_${ESS_DOCS_TRANSFER_TYPE.TO_ORDER}`}
          name={metaData.name}
          value={ESS_DOCS_TRANSFER_TYPE.TO_ORDER}
          checked={value.type === ESS_DOCS_TRANSFER_TYPE.TO_ORDER}
          onChange={handleTypeChange}
          disabled={disabled}
        />
        <StyledLabel htmlFor={`${id}_type_${ESS_DOCS_TRANSFER_TYPE.TO_ORDER}`}>
          {t(
            'features.DP.EssDocs.components.EssDocsTransferTypeInput.text.toOrderDescription'
          )}
        </StyledLabel>
      </RadioContainer>

      {value.type === ESS_DOCS_TRANSFER_TYPE.TO_ORDER && (
        <GridRow>
          <StyledGridColumn lg={4}>
            <div className="flex">
              <div className="lc-form-label flex-1">To order party</div>
            </div>
            <BaseSelect
              {...props}
              id={`${id}_endorsee`}
              options={options}
              value={selectedOption}
              placeholder={defaultPlaceHolder}
              onChange={handleEndorseeChange}
              backspaceRemovesValue={false}
            />
          </StyledGridColumn>
        </GridRow>
      )}
    </>
  );
};

const StyledLabel = styled.label`
  margin-left: 10px;
  font-size: 14px;
  line-height: 1.43;
`;

const RadioContainer = styled.div`
  margin-bottom: 4px;
`;

const StyledGridColumn = styled(GridColumn)`
  padding: 12px 0 0 0;
  margin-left: 28px;
`;

export default EssDocsTransferTypeInput;
