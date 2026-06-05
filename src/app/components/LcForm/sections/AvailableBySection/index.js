/* eslint-disable react-hooks/exhaustive-deps */

import { get } from 'lodash';
import { EnumPipe } from 'Pipes';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

import { cordaVersionMapSelector } from 'src/appv2/modules/identity';
import { getVersionsFromMap } from '../../../Common/BackwardCompatible';
import { isSinglePaymentAvailable } from '../../utils';

import MultipleSelectionAvailableBy from './MultipleSelectionAvailableBy';
import SingleSelectionAvailableBy from './SingleSelectionAvailableBy';

const AvailableBySection = ({
  content,
  typeOptions,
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
  onChange
}) => {
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const availableTypeOptions = EnumPipe.parse(typeOptions);
  const { drawee, ...restParties } = content.parties; // since drawee banks will not receive lc, their versions are not taken into consideration
  const allParties = [...Object.values(restParties)];
  const versions = getVersionsFromMap(allParties, cordaVersionMap);
  const showSingleSelection = Boolean(
    (contractVersion || (versions?.length ?? 0) > 0) &&
      isSinglePaymentAvailable(contractVersion, versions)
  );
  const hasTypeCreditValue = !!content.typeCredit;

  useEffect(() => {
    // If one of the parties is in older version, show single selection component.
    // Data created under opposite components must be reset to prevent misjudge in backend
    if (showSingleSelection) {
      onChange({ typeCredits: null, typeCreditsCondition: null });
    } else if (hasTypeCreditValue) {
      // multiple selection and has single selection value, should clear all related fields
      // it shouldn't have related fields filled but missing typeCredit
      onChange({
        typeCredit: null,
        draftsAt: null,
        deferredPaymentDetails: null,
        draweeLegalName: null,
        draweeSWIFTBIC: null,
        parties: {
          ...content.parties,
          drawee: null
        },
        partyAddresses: {
          ...content.partyAddresses,
          drawee: null
        }
      });
    }
  }, [showSingleSelection, hasTypeCreditValue]);

  return showSingleSelection ? (
    <SingleSelectionAvailableBy
      content={content}
      typeCredit={content.typeCredit}
      draftsAt={content.draftsAt}
      drawee={get(content, 'parties.issuer')}
      draweeAddress={get(content, 'partyAddresses.issuer', '')}
      deferredPaymentDetails={content.deferredPaymentDetails}
      bankOptions={bankOptions}
      disabled={disabled}
      availableTypeOptions={availableTypeOptions}
      onChange={onChange}
      isFieldModified={isFieldModified}
      isFieldAmended={isFieldAmended}
      renderFieldHintIcon={renderFieldHintIcon}
      renderFieldHintContent={renderFieldHintContent}
      hasFieldError={hasFieldError}
      isFormCreatable={isFormCreatable}
      isFormEditable={isFormEditable}
    />
  ) : (
    <MultipleSelectionAvailableBy
      bankOptions={bankOptions}
      content={content}
      disabled={disabled}
      availableTypeOptions={availableTypeOptions}
      onChange={onChange}
      isFieldModified={isFieldModified}
      isFieldAmended={isFieldAmended}
      hasChange={hasChange}
      contractVersion={contractVersion}
      renderFieldHintIcon={renderFieldHintIcon}
      renderFieldHintContent={renderFieldHintContent}
      hasFieldError={hasFieldError}
      isFormCreatable={isFormCreatable}
      isFormEditable={isFormEditable}
      amendments={amendments}
    />
  );
};

export default AvailableBySection;
