import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import FieldHintIcon from '../../Common/FieldHintIcon';
import { withFieldHint } from '../../Common/FieldHintWrapper';
import RelativeContainer from '../../Common/RelativeContainer';
import Textbox from '../../Common/Textbox';

import {
  ActionContainer,
  DescriptionColumn,
  StyledGridRow,
  TypeColumn
} from './components';
import { descriptionPlaceholderToI18nKeyMap } from './utils';

const DocumentRow = ({
  document = {},
  defaultType,
  onDocumentChange,
  selected = true,
  disabled,
  typeComponent,
  actionComponent,
  getAmendments,
  className,
  renderFieldHintIcon,
  renderFieldHintContent,
  isFieldHintOpen,
  toggleFieldHint,
  hasError
}) => {
  const { t } = useTranslation();
  const changeByKey = (key, value) => {
    onDocumentChange({
      ...document,
      [key]: value
    });
  };

  const handleTypeChange = type => {
    onDocumentChange({
      ...document,
      documentType: type,
      subtype: null
    });
  };
  const handleTransportDocumentTypeChange = (type, subtype) => {
    onDocumentChange({
      ...document,
      transportDocumentType: type,
      subtype: subtype
    });
  };
  const handleSubTypeChange = subtype => {
    changeByKey('subtype', subtype);
  };
  const handleDescriptionChange = description =>
    changeByKey('description', description);

  const amendments = [
    'documentType',
    'transportDocumentType',
    'subtype',
    'description'
  ]
    .map(it => ({
      key: it,
      amendment: getAmendments(it)
    }))
    .filter(it => it.amendment);

  const hasChanged = {
    documentType: !!amendments.find(el => el.key === 'documentType'),
    transportDocumentType: !!amendments.find(
      el => el.key === 'transportDocumentType'
    ),
    subtype: !!amendments.find(el => el.key === 'subtype'),
    description: !!amendments.find(el => el.key === 'description')
  };

  return (
    <RelativeContainer>
      <StyledGridRow
        data-testid={`DocumentRow_${defaultType}`}
        className={className}
        hasError={hasError}
        hasChanged={amendments.length > 0}
      >
        <TypeColumn lg={4}>
          {actionComponent && (
            <ActionContainer data-testid={`DocumentRow_${defaultType}_action`}>
              {actionComponent}
            </ActionContainer>
          )}
          {typeComponent(
            document,
            disabled,
            hasChanged,
            handleTypeChange,
            handleTransportDocumentTypeChange,
            handleSubTypeChange
          )}
        </TypeColumn>
        <DescriptionColumn lg={8}>
          <Textbox
            data-testid={`DocumentRow_${defaultType}_description_Textbox`}
            className={`is-fullwidth lc-form-input ${
              hasChanged.description ? 'is-changed' : ''
            }`}
            value={document.description || ''}
            onChange={e => handleDescriptionChange(e.target.value)}
            disabled={!selected || disabled}
            placeholder={
              t(descriptionPlaceholderToI18nKeyMap[defaultType]) ||
              t('common.label.documentConditions')
            }
          />
        </DescriptionColumn>
        {amendments.length > 0 && (
          <FieldHintIconContainer>
            {renderFieldHintIcon(toggleFieldHint)}
          </FieldHintIconContainer>
        )}
        {hasError && (
          <FieldHintIconContainer>
            <FieldHintIcon type={'danger'} />
          </FieldHintIconContainer>
        )}
      </StyledGridRow>
      {isFieldHintOpen && renderFieldHintContent(toggleFieldHint)}
    </RelativeContainer>
  );
};

const FieldHintIconContainer = styled.div`
  .lc-form-label-alert {
    right: -18px;
  }
`;

export default withFieldHint(DocumentRow);
