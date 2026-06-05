import { diffLines } from 'diff';
import React, { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { AmendmentConversion } from '../../convert';
import useTranslateInputValue from '../../hooks/useTranslateInputValue';

const FieldChangeEntry = ({ fieldName, diffObj }) => {
  const { t } = useTranslation();
  const translateInputValue = useTranslateInputValue();

  const fieldPath = diffObj.subFieldName
    ? [fieldName, diffObj.subFieldName].filter(value => !!value).join('.')
    : fieldName;
  const [transKey, documentType] =
    AmendmentConversion.getAmendmentTitle(fieldPath);
  const translatedFieldName = t(transKey, { documentType });

  return (
    <StyledMessage>
      {diffObj.add && (
        <span>
          {t('components.LcForm.FieldChangeHint.text.amendmentAction', {
            subFieldName: diffObj.subFieldName && `${translatedFieldName} `,
            action: formatAction(
              t('components.LcForm.FieldChangeHint.label.added'),
              !!diffObj.subFieldName
            ),
            target: translateInputValue(diffObj.add, fieldPath)
          })}
        </span>
      )}
      {diffObj.remove && (
        <span>
          {t('components.LcForm.FieldChangeHint.text.amendmentAction', {
            subFieldName: diffObj.subFieldName && `${translatedFieldName} `,
            action: formatAction(
              t('components.LcForm.FieldChangeHint.label.removed'),
              !!diffObj.subFieldName
            ),
            target: translateInputValue(diffObj.remove, fieldPath)
          })}
        </span>
      )}
      {diffObj.change &&
        (isDiffString(fieldName, diffObj.subFieldName) ? (
          <>
            {diffObj.subFieldName && <div>{translatedFieldName}</div>}
            <StringDiff
              oldStr={translateInputValue(diffObj.changeFrom, fieldPath)}
              newStr={translateInputValue(diffObj.changeTo, fieldPath)}
            />
          </>
        ) : (
          <>
            {diffObj.subFieldName && <span>{translatedFieldName} </span>}
            <span>
              {formatAction(
                t('components.LcForm.FieldChangeHint.label.changedFrom'),
                !!diffObj.subFieldName
              )}{' '}
            </span>
            <span className="is-text-italic">
              {translateInputValue(diffObj.changeFrom, fieldPath)}
            </span>
            <span> {t('components.LcForm.FieldChangeHint.label.to')} </span>
            <strong>{translateInputValue(diffObj.changeTo, fieldPath)}</strong>
          </>
        ))}
    </StyledMessage>
  );
};

const fieldListToBeDiffed = [
  'partyAddresses.applicant',
  'partyAddresses.beneficiary',
  'partyAddresses.issuer',
  'partyAddresses.confirmingBank',
  'partyAddresses.advisingBank',
  'partyAddresses.availableWithBank',
  'partyAddresses.drawee',
  'deferredPaymentDetails',
  'draftsAt',
  'additionalAmountsCovered',
  'placePresentation',
  'shipmentPeriod',
  'goods',
  'typeOfPresentation',
  'placeOfTakingInCharge',
  'portLoading',
  'portDischarge',
  'placeOfFinalDestination',
  'detailsCharges',
  'additionalConditions',
  'issuerClause.content',
  'instructionsToPayingBank'
];

const subFieldListToBeDiffed = ['description'];

const isDiffString = (fieldName, subFieldName) => {
  if (
    fieldName.startsWith('documentsRequired') ||
    fieldName.startsWith('otherDocumentsRequired')
  ) {
    return subFieldListToBeDiffed.includes(subFieldName);
  }
  return fieldListToBeDiffed.includes(fieldName);
};

const formatAction = (actionString, isAllLowerCase) => {
  return isAllLowerCase ? actionString.toLowerCase() : actionString;
};

const StringDiff = ({ oldStr, newStr }) => {
  const { t } = useTranslation();

  const diff = diffLines(oldStr, newStr);
  return diff.map((part, index) => (
    <Fragment key={index}>
      {part.added && (
        <InputAction {...part}>
          {' '}
          [{t('components.LcForm.FieldChangeHint.label.added')}]{' '}
        </InputAction>
      )}
      {part.removed && (
        <InputAction {...part}>
          {' '}
          [{t('components.LcForm.FieldChangeHint.label.deleted')}]{' '}
        </InputAction>
      )}
      <InputValue key={index} {...part}>
        {part.value}
      </InputValue>
    </Fragment>
  ));
};

const StyledMessage = styled.div`
  margin: 4px 0;
  line-height: 1.43;
  white-space: pre-wrap;
`;

const InputValue = styled.span`
  text-decoration: ${props => props.removed && 'line-through'};
  background: ${props =>
    props.removed ? '#F8BBD0' : props.added && '#BBDEFB'};
`;

const InputAction = styled.span`
  color: ${props => (props.removed ? '#AD1457' : props.added && '#1565C0')};
  background: ${props =>
    props.removed ? '#F8BBD0' : props.added && '#BBDEFB'};
`;

export default FieldChangeEntry;
