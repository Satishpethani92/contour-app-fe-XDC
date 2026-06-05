import React from 'react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  FormField,
  FormPanel,
  FormPanelContent,
  validator
} from 'src/appv2/components/Form';
import { isEmpty } from 'src/appv2/utils/validation';
import { presentationDraftReturnReason } from 'src/appv2/utils/api/presentationState';
import { Others as OthersField } from '../../../../core';
import { useAppI18nContext } from '../../../../i18n';
import {
  DemandPresentationBankAction,
  getDPEntitySelector,
  getDPInfoSelector,
  getPartyChainInfoSelector,
  userActionSelector
} from '../../../../redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { Membership } from 'src/types';

const useDisplayPermission = () => {
  const identiy = useSelector(currentIdentitySelector) as
    | Membership
    | undefined;
  const { currentParty, previousParty } = useSelector(
    getPartyChainInfoSelector
  );
  return useMemo(() => {
    const applicableParties = [];
    currentParty && applicableParties.push(currentParty.party);
    previousParty && applicableParties.push(previousParty.party);
    return !!identiy && applicableParties.includes(identiy.party);
  }, [currentParty, identiy, previousParty]);
};

const ReasonForReturn = ({ preview }: { preview?: boolean }) => {
  const t = useAppI18nContext();
  const userAction = useSelector(userActionSelector);
  const dp = useSelector(getDPEntitySelector);
  const { reasonForReturn } = useSelector(getDPInfoSelector) || {};
  const reasonForReturnValue = useMemo(
    // default to undefined to avoid controlling the input unnecessarily
    () => {
      if (
        userAction?.action === DemandPresentationBankAction.returnPresentation
      ) {
        return undefined;
      }
      return presentationDraftReturnReason(dp) || reasonForReturn || undefined;
    },
    [dp, reasonForReturn, userAction]
  );
  const fieldProps = useMemo(
    () => ({
      validation: [
        validator(isEmpty, 'validation_returnPresentationReasonRequired')
      ],
      value: reasonForReturnValue
    }),
    [reasonForReturnValue]
  );
  const displayPermission = useDisplayPermission();

  if (
    displayPermission &&
    (fieldProps?.value ||
      userAction?.action === DemandPresentationBankAction.returnPresentation)
  )
    return (
      <FormPanel
        readOnly={
          preview ||
          userAction?.action !== DemandPresentationBankAction.returnPresentation
        }
        title={t('title', { context: 'returnReason' })}
      >
        <FormPanelContent>
          <FormField name={OthersField.returnReason} fieldProps={fieldProps} />
        </FormPanelContent>
      </FormPanel>
    );
  return null;
};

export default ReasonForReturn;
