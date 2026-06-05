import React from 'react';
import styled from 'styled-components';

import { withFieldHint } from '../../../../Common/FieldHintWrapper';
import RelativeContainer from '../../../../Common/RelativeContainer';
import { GridColumn } from '../../../../Grid';
import {
  ActionContainer,
  StyledGridRow,
  DescriptionColumn,
  TypeColumn,
  Type,
  StyledCheckBox
} from '../../../RequiredDocumentsInput/components';
import { TYPE_CREDIT } from '../constants';
import { buildMap } from '../utils';

import AvailableByAcceptanceForm from './AvailableByAcceptanceForm';
import AvailableByDeferredPaymentForm from './AvailableByDeferredPaymentForm';

const AvailableByFormRow = ({
  option,
  bankOptions,
  content,
  amendments,
  contractVersion,
  disabled,
  onChange,
  isFieldModified,
  isFieldAmended,
  isFormCreatable,
  isFormEditable,
  hasFieldError,
  renderFieldHintIcon,
  renderFieldHintContent,
  isFieldHintOpen,
  toggleFieldHint
}) => {
  const idForAvailableByNegotiation = 'availableByNegotiation';
  const amendmentKeys = Object.keys(amendments);
  const typeCreditsMap = buildMap(content.typeCredits, 'typeCredit');
  const isChecked = typeCreditsMap.has(option.value);
  const optionAmendments = amendmentKeys
    .filter(key => key.includes(option.value))
    .map(key => ({
      key,
      amendment: amendments[key]
    }));

  const handleTypeCreditOptionToggle = typeCredit => event => {
    if (event.target.checked) {
      let availableCreditsProps = {};
      switch (typeCredit) {
        case TYPE_CREDIT.SIGHT:
          break;
        case TYPE_CREDIT.DEFERRED_PAYMENT:
          availableCreditsProps = {
            deferredPaymentDetails: null
          };
          break;
        case TYPE_CREDIT.ACCEPTANCE:
          availableCreditsProps = {
            draftsAt: null,
            drawee: null,
            draweeAddress: null,
            draweeSWIFTBIC: null,
            draweeLegalName: null
          };
          break;
        case TYPE_CREDIT.NEGOTIABLE_CREDIT:
          availableCreditsProps = {
            deferredPaymentDetails: null
          };
          break;
        default:
          break;
      }
      typeCreditsMap.set(typeCredit, { typeCredit, availableCreditsProps });
    } else {
      typeCreditsMap.delete(typeCredit);
    }

    onChange({ typeCredits: [...typeCreditsMap.values()] });
  };

  const onNegotiationOptionChange = optionValue => event => {
    let availableCreditsProps;
    if (optionValue === TYPE_CREDIT.ACCEPTANCE) {
      availableCreditsProps = {
        draftsAt: null,
        drawee: null,
        draweeAddress: null,
        draweeSWIFTBIC: null,
        draweeLegalName: null
      };
    } else {
      availableCreditsProps = { deferredPaymentDetails: null };
    }

    typeCreditsMap.set(TYPE_CREDIT.NEGOTIABLE_CREDIT, {
      typeCredit: TYPE_CREDIT.NEGOTIABLE_CREDIT,
      availableCreditsProps
    });

    onChange({ typeCredits: [...typeCreditsMap.values()] });
  };

  const negotiationCredit = typeCreditsMap.get(TYPE_CREDIT.NEGOTIABLE_CREDIT);
  const isDeferredPaymentFormSelectedForNegotiation =
    negotiationCredit?.availableCreditsProps.hasOwnProperty(
      'deferredPaymentDetails'
    );
  return (
    <RelativeContainer>
      <StyledGridRow
        key={option.value}
        hasChanged={optionAmendments.length > 0}
      >
        <TypeColumn lg={4}>
          <ActionContainer>
            <StyledCheckBox
              type="checkbox"
              checked={isChecked}
              onChange={handleTypeCreditOptionToggle(option.value)}
              disabled={disabled}
              data-testid={`${option.value}_checkbox`}
            />
          </ActionContainer>
          <Type>{option.label}</Type>
        </TypeColumn>
        <DescriptionColumn lg={8}>
          <GridColumn>
            {option.value === TYPE_CREDIT.DEFERRED_PAYMENT && isChecked && (
              <AvailableByDeferredPaymentForm
                typeCreditsMap={typeCreditsMap}
                typeCredit={TYPE_CREDIT.DEFERRED_PAYMENT}
                isFormEditable={isFormEditable}
                isFieldModified={isFieldModified}
                isFieldAmended={isFieldAmended}
                hasFieldError={hasFieldError}
                disabled={disabled}
                onChange={onChange}
                amendments={amendments}
              />
            )}
            {option.value === TYPE_CREDIT.ACCEPTANCE && isChecked && (
              <AvailableByAcceptanceForm
                typeCreditsMap={typeCreditsMap}
                content={content}
                bankOptions={bankOptions}
                typeCredit={TYPE_CREDIT.ACCEPTANCE}
                contractVersion={contractVersion}
                isFormEditable={isFormEditable}
                isFieldModified={isFieldModified}
                isFieldAmended={isFieldAmended}
                hasFieldError={hasFieldError}
                renderFieldHintIcon={renderFieldHintIcon}
                renderFieldHintContent={renderFieldHintContent}
                disabled={disabled}
                onChange={onChange}
                amendments={amendments}
              />
            )}
            {option.value === TYPE_CREDIT.NEGOTIABLE_CREDIT && isChecked && (
              <>
                <div className="lc-form-row multiple-select-row is-flex">
                  <input
                    type="radio"
                    name="availableBy"
                    id="availableByDeferredPayment"
                    disabled={disabled}
                    onChange={onNegotiationOptionChange(
                      TYPE_CREDIT.DEFERRED_PAYMENT
                    )}
                    checked={isDeferredPaymentFormSelectedForNegotiation}
                  />
                  <AvailableByDeferredPaymentForm
                    typeCreditsMap={typeCreditsMap}
                    deferredPaymentDetails={content.deferredPaymentDetails}
                    typeCredit={TYPE_CREDIT.NEGOTIABLE_CREDIT}
                    isFormEditable={isFormEditable}
                    isFieldModified={isFieldModified}
                    isFieldAmended={isFieldAmended}
                    hasFieldError={hasFieldError}
                    disabled={
                      disabled || !isDeferredPaymentFormSelectedForNegotiation
                    }
                    onChange={onChange}
                  />
                </div>
                <div className="lc-form-row multiple-select-row is-flex">
                  <input
                    type="radio"
                    name="availableBy"
                    id={idForAvailableByNegotiation}
                    disabled={disabled}
                    onChange={onNegotiationOptionChange(TYPE_CREDIT.ACCEPTANCE)}
                    checked={!isDeferredPaymentFormSelectedForNegotiation}
                  />
                  <AvailableByAcceptanceForm
                    id={idForAvailableByNegotiation}
                    typeCreditsMap={typeCreditsMap}
                    content={content}
                    bankOptions={bankOptions}
                    typeCredit={TYPE_CREDIT.NEGOTIABLE_CREDIT}
                    contractVersion={contractVersion}
                    isFormEditable={isFormEditable}
                    isFieldModified={isFieldModified}
                    isFieldAmended={isFieldAmended}
                    hasFieldError={hasFieldError}
                    renderFieldHintIcon={renderFieldHintIcon}
                    renderFieldHintContent={renderFieldHintContent}
                    disabled={
                      disabled || isDeferredPaymentFormSelectedForNegotiation
                    }
                    onChange={onChange}
                    amendments={amendments}
                  />
                </div>
              </>
            )}
          </GridColumn>
        </DescriptionColumn>
        {optionAmendments.length > 0 && (
          <FieldHintIconContainer>
            {renderFieldHintIcon(`typeCredits.${option.value}`)(
              toggleFieldHint
            )}
          </FieldHintIconContainer>
        )}
      </StyledGridRow>
      {isFieldHintOpen &&
        renderFieldHintContent(`typeCredits.${option.value}`)(toggleFieldHint)}
    </RelativeContainer>
  );
};

const FieldHintIconContainer = styled.div`
  .lc-form-label-alert {
    right: -18px;
  }
`;

export default withFieldHint(AvailableByFormRow);
