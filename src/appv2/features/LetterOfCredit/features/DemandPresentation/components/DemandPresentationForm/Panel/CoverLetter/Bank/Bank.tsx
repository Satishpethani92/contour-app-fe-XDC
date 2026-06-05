import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  FormPanel,
  FormPanelContent,
  validator
} from 'src/appv2/components/Form';
import { fieldsAdded } from 'src/appv2/components/Form/redux';
import {
  InputRestrictions,
  PresentationStatus,
  Product,
  UserParty,
  UserPartyType
} from 'src/types';
import { useAppDispatch } from 'src/store';
import { BankCoverLetter, Meta, replaceBank } from '../../../../../core';
import { useAppI18nContext } from '../../../../../i18n';
import {
  DemandPresentationBankAction,
  getDPEntitySelector,
  getDPInfoSelector,
  getDPParticipantDetailsSelector,
  userActionSelector
} from '../../../../../redux';
import { useBankCoverLetterAvailable, useBankDisplayName } from '../hooks';
import BankCharges from './BankCharges';
import BankField from './BankField';
import BankRemittanceCode from './BankRemittanceCode';
import { BankCoverLetterProps } from './common';
import { useDPStatus } from '../../../../../hooks';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';
import { isDateFormatted } from 'src/appv2/utils/moment';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { versionSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import { TagContainer, Tags } from '../../../DemandPresentationForm';
import { fontWeights } from 'src/app/ui/components/Variables';

const useTitle = (bank: UserPartyType) => {
  const t = useAppI18nContext();
  const dcType = useDcListType();
  const bankDisplayName = useBankDisplayName(bank);
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const status = useDPStatus();

  return useMemo(() => {
    const isAccepted =
      status &&
      (
        [
          PresentationStatus.IssuingBankAccepted,
          PresentationStatus.IssuingBankClose,
          PresentationStatus.IssuingBankReleased,
          PresentationStatus.IssuingBankSetDueDate
        ] as string[]
      ).includes(status);
    const isCurrentlyNominatedBankRole =
      myRoles.nominatedBank &&
      bank === UserParty.nominatedBank &&
      dcType === Product.DC_EXPORT;
    const isCurrentBankMyRole =
      isCurrentlyNominatedBankRole ||
      (myRoles.confirmingBank && bank === UserParty.confirmingBank) ||
      (myRoles.presentingBank && bank === UserParty.presentingBank);
    return [
      t('title', {
        context:
          isCurrentBankMyRole && !isAccepted
            ? 'coverLetter'
            : 'coverLetterFrom',
        party: bankDisplayName
      }),
      t('subTitle', {
        context: isCurrentBankMyRole
          ? 'coverLetterBank'
          : 'coverLetterAlternate'
      })
    ];
  }, [dcType, bank, bankDisplayName, myRoles, status, t]);
};

const useOverlapGuard = (bank: UserPartyType) => {
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const { confirmingBankIdentity, availableWithBankIdentity } = useSelector(
    getDPParticipantDetailsSelector
  );
  const dp = useSelector(getDPEntitySelector);
  const presentThrough = dataWrapperData(dp)?.presentedThrough;
  // priority order: presenting bank, nominated bank, confirming bank
  if (
    bank === UserParty.confirmingBank &&
    ((myRoles.confirmingBank && myRoles.nominatedBank) ||
      confirmingBankIdentity === availableWithBankIdentity)
  )
    return false;
  if (
    bank === UserParty.nominatedBank &&
    ((myRoles.presentingBank && myRoles.nominatedBank) ||
      (presentThrough && presentThrough === availableWithBankIdentity))
  )
    return false;
  return true;
};

const Bank = (props: BankCoverLetterProps) => {
  const { bank, preview, isSwiftToggle } = props;
  const [validatedDate, setValidatedDate] = useState<{
    [x: string]: string;
  }>({});
  const visible = useOverlapGuard(bank);
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const coverLetterIsAvailable = useBankCoverLetterAvailable(bank);
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const documentVersion = useSelector(versionSelector);
  const isExtendedDetailsSupported = isVersionCompatible(
    Feature.fieldPropsChangesV9,
    documentVersion
  );
  const [title, subtitle] = useTitle(bank);
  const fields = useMemo(() => {
    if (!bank) {
      return [];
    }
    return Object.values(Meta.buildBankCoverLetter(bank));
  }, [bank]);
  useEffect(() => {
    fields?.length && dispatch(fieldsAdded(Object.values(fields)));
  }, [bank, dispatch, fields]);

  const userAction = useSelector(userActionSelector);
  const isEditable = useMemo(() => {
    return myRoles[bank] &&
      userAction?.action === DemandPresentationBankAction.forwardPresentation
      ? true
      : undefined;
  }, [bank, myRoles, userAction]);
  const panelReadOnly = preview ? true : isEditable ? false : undefined;

  const handleChangeDate = useCallback(
    (name: string, value: string) => {
      setValidatedDate({ ...validatedDate, [name]: value });
    },
    [validatedDate]
  );

  const principalAmountDateName = useMemo(
    () => replaceBank(BankCoverLetter.principalAmountDate, bank),
    [bank]
  );
  const totalAmountDateName = useMemo(
    () => replaceBank(BankCoverLetter.totalAmountDate, bank),
    [bank]
  );

  if (!coverLetterIsAvailable && !isEditable) return null;
  if (!visible) return null;
  return (
    <FormPanel readOnly={panelReadOnly} title={title} description={subtitle}>
      <FormPanelContent>
        <BankField bank={bank} name={BankCoverLetter.principalAmount} />
        <BankField
          bank={bank}
          name={BankCoverLetter.principalAmountDate}
          fieldProps={{
            onChange: (value: string) =>
              handleChangeDate(principalAmountDateName, value),
            validation: [
              validator(
                () => isDateFormatted(validatedDate[principalAmountDateName]),
                'validation_required'
              )
            ]
          }}
        />
      </FormPanelContent>
      <FormPanelContent>
        <BankField bank={bank} name={BankCoverLetter.additionalAmount} />
        {null}
      </FormPanelContent>
      <FormPanelContent>
        <div>
          <BankCharges bank={bank} />
          {isSwiftToggle && (
            <TagContainer
              left="162px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t('common.label.charges')}
                fontWeight={fontWeights.semiBold}
                number="71D"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <BankField bank={bank} name={BankCoverLetter.totalAmount} />
        <BankField
          bank={bank}
          name={BankCoverLetter.totalAmountDate}
          fieldProps={{
            onChange: (value: string) =>
              handleChangeDate(totalAmountDateName, value),
            validation: [
              validator(
                () => isDateFormatted(validatedDate[totalAmountDateName]),
                'validation_required'
              )
            ]
          }}
        />
      </FormPanelContent>
      <FormPanelContent>
        <div>
          <BankField bank={bank} name={BankCoverLetter.remittanceBank} />
          {isSwiftToggle && (
            <TagContainer
              left="292px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t('common.label.reimbursingBank')}
                fontWeight={fontWeights.semiBold}
                number="53a"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent separator>
        <BankField
          bank={bank}
          name={BankCoverLetter.remittanceDetails}
          fieldProps={
            isExtendedDetailsSupported
              ? { maxLength: InputRestrictions.length10000 }
              : undefined
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <div>
          <BankField bank={bank} name={BankCoverLetter.remittanceInformation} />
          {isSwiftToggle && (
            <TagContainer
              left="190px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t('common.label.senderToReceiverInformation')}
                fontWeight={fontWeights.semiBold}
                number="72Z"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <BankRemittanceCode {...props} />
      </FormPanelContent>
      <FormPanelContent>
        <BankField
          bank={bank}
          name={BankCoverLetter.additionalDetails}
          fieldProps={
            isExtendedDetailsSupported
              ? { maxLength: InputRestrictions.length10000 }
              : undefined
          }
        />
      </FormPanelContent>
    </FormPanel>
  );
};

export default Bank;
