import { TextField } from 'Components/Common/Field';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { withFieldHint } from '../../../Common/FieldHintWrapper';
import { GridColumn } from '../../../Grid';
import AvailableByFormRow from './components/AvailableByFormRow';

const MultipleSelectionAvailableBy = ({
  availableTypeOptions,
  content,
  bankOptions,
  amendments,
  contractVersion,
  disabled,
  isFormCreatable,
  isFormEditable,
  isFieldModified,
  isFieldAmended,
  hasFieldError,
  renderFieldHintIcon,
  renderFieldHintContent,
  hasChange,
  onChange,
  toggleHint
}) => {
  const { t } = useTranslation();
  const translatedOptions = availableTypeOptions.map(({ label, value }) => ({
    label: t(label),
    value
  }));

  const onConditionChange = event => {
    onChange({ typeCreditsCondition: event.target.value });
  };

  return (
    <div className="lc-form-group">
      <div className="lc-form-row multiple-select-row">
        <div data-testid="type-credits" className="vt-col is-12">
          <label className="lc-form-group-label" data-label="typeCredit">
            {t('common.LcForm.label.typeCredit')}
            {hasFieldError('typeCredit') &&
              renderFieldHintIcon('typeCredit')(toggleHint)}
          </label>
          {translatedOptions.map(option => {
            return (
              <AvailableByFormRow
                key={option.value}
                option={option}
                bankOptions={bankOptions}
                content={content}
                amendments={amendments}
                onChange={onChange}
                disabled={disabled}
                isFieldModified={isFieldModified}
                isFieldAmended={isFieldAmended}
                isFormEditable={isFormEditable}
                hasFieldError={hasFieldError}
                contractVersion={contractVersion}
                renderFieldHintIcon={renderFieldHintIcon}
                renderFieldHintContent={renderFieldHintContent}
              />
            );
          })}
          <GridColumn>
            <TextField>
              {{
                key: 'typeCreditsCondition',
                label: t('common.label.suffix', {
                  value: t('common.LcForm.label.typeCreditsCondition'),
                  suffix: t('common.label.optional')
                }),
                element: 'textarea',
                col: 12,
                renderFieldHintIcon: renderFieldHintIcon(
                  'typeCreditsCondition'
                ),
                renderFieldHintContent: renderFieldHintContent(
                  'typeCreditsCondition'
                ),
                hasChange: hasChange('typeCreditsCondition'),
                disabled: !(isFormCreatable || isFormEditable),
                onChange: onConditionChange,
                value: content.typeCreditsCondition,
                maxLength: 52000
              }}
            </TextField>
          </GridColumn>
        </div>
      </div>
    </div>
  );
};

export default withFieldHint(MultipleSelectionAvailableBy);
