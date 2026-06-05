import React from 'react';
import { useContext, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  FieldText,
  FormContext,
  FormField,
  FormPanel,
  FormPanelContent,
  getOptionLabel,
  getOptionValue,
  usePanelContext,
  validator
} from 'src/appv2/components/Form';
import { getFieldByIdSelector } from 'src/appv2/components/Form/redux';
import { locStateParties } from 'src/appv2/utils/api/locState';
import { formatDateTime, DateTimeFormat } from 'src/appv2/utils/moment';
import { PresentationDetails } from '../../../../core';
import { useAppI18nContext } from '../../../../i18n';
import {
  getDPEntitySelector,
  getDPParticipantDetailsSelector,
  getLocCurrencySelector,
  getFormDataSelector,
  getLocEntitySelector,
  userActionSelector,
  DemandPresentationBankAction
} from '../../../../redux';
import MoreDetails from './MoreDetails';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { isEmpty } from 'src/appv2/utils/validation';
import { useLowerPartyVersionAlert } from '../../hooks';
import { TagContainer, Tags } from '../../DemandPresentationForm';
import { fontWeights } from 'src/app/ui/components/Variables';

function getFilterCallback<T>({
  keyword,
  exclude
}: {
  keyword?: string;
  exclude?: T;
}) {
  return (option: T): boolean => {
    const matchesExcluded =
      !!exclude && getOptionValue(exclude) === getOptionValue(option);
    if (matchesExcluded) return false;
    return (
      !keyword ||
      (!!keyword &&
        getOptionLabel(option).toLowerCase().includes(keyword.toLowerCase()))
    );
  };
}

function rebuildOptions<T = any>(
  options: T[],
  {
    exclude,
    keyword,
    readOnly
  }: { exclude?: T; keyword?: string; readOnly?: boolean }
) {
  return readOnly || (!keyword && !exclude)
    ? options
    : [...options].filter(
        getFilterCallback({
          exclude,
          keyword
        })
      );
}

const useAdditionalBankFields = (preview?: boolean) => {
  const t = useAppI18nContext();
  const currentIdentity = useSelector(currentIdentitySelector);
  const loc = useSelector(getLocEntitySelector);
  const { issuerIdentity } = useSelector(getDPParticipantDetailsSelector) || {};
  const formValue = useSelector(getFormDataSelector);
  const presentToFormValue = formValue[PresentationDetails.nominatedBank];
  const presentToRefFormValue =
    formValue[PresentationDetails.nominatedBankRefNo];
  const presentToAddressFormValue =
    formValue[PresentationDetails.nominatedBankAddress];
  const presentThroughFormValue = formValue[PresentationDetails.presentThrough];
  const presentThroughRefFormValue =
    formValue[PresentationDetails.presentThroughRefNo];
  const presentThroughAddressFormValue =
    formValue[PresentationDetails.presentThroughAddress];

  const [presentTo, presentThrough] = useMemo((): [boolean, boolean] => {
    const locParties = locStateParties(loc);
    const participants = Object.values(locParties ?? {}).filter(
      identity => !!identity
    );
    const presentToIsIssuerAndNewlyNominatedBank =
      locParties?.availableWithAnyBank &&
      presentToFormValue &&
      locParties?.availableWithAnyBank &&
      issuerIdentity &&
      issuerIdentity === presentToFormValue;
    return [
      !!presentToFormValue &&
        (!participants.includes(presentToFormValue) ||
          presentToIsIssuerAndNewlyNominatedBank),
      !!presentThroughFormValue &&
        !participants.includes(presentThroughFormValue)
    ];
  }, [issuerIdentity, loc, presentThroughFormValue, presentToFormValue]);
  const userAction = useSelector(userActionSelector)?.action;
  const isForwardingAction =
    userAction === DemandPresentationBankAction.forwardPresentation;
  const fieldProps = useMemo(() => {
    const currentIdentityIsPresentToBank =
      presentToFormValue && presentToFormValue === currentIdentity?.party;
    const currentIdentityIsPresentThroughBank =
      presentThroughFormValue &&
      presentThroughFormValue === currentIdentity?.party;

    const buildProps = ({
      enabled,
      value,
      bank
    }: {
      enabled?: boolean;
      value?: string;
      bank?: {
        through?: boolean;
      };
    }) => {
      if (enabled && isForwardingAction) {
        if (preview) {
          return {
            validation: []
          };
        }
        return {
          readOnly: false,
          validation: [validator(isEmpty, 'validation_required')]
        };
      }
      return {
        readOnly: true,
        value:
          value ||
          t('placeholder', {
            context: bank?.through
              ? 'inputByPresentThroughBank'
              : 'inputByPresentToBank'
          })
      };
    };

    return {
      presentTo: {
        address: buildProps({
          enabled: currentIdentityIsPresentToBank,
          value: presentToAddressFormValue
        }),
        ref: buildProps({
          enabled: currentIdentityIsPresentToBank,
          value: presentToRefFormValue
        })
      },
      presentThrough: {
        address: buildProps({
          enabled: currentIdentityIsPresentThroughBank,
          value: presentThroughAddressFormValue,
          bank: {
            through: true
          }
        }),
        ref: buildProps({
          enabled: currentIdentityIsPresentThroughBank,
          value: presentThroughRefFormValue,
          bank: {
            through: true
          }
        })
      }
    };
  }, [
    currentIdentity,
    isForwardingAction,
    presentThroughAddressFormValue,
    presentThroughFormValue,
    presentThroughRefFormValue,
    presentToAddressFormValue,
    presentToFormValue,
    presentToRefFormValue,
    preview,
    t
  ]);
  return { presentTo, presentThrough, fieldProps };
};
const usePresentationOptions = () => {
  const { readOnly } = usePanelContext();
  const [presentToSearch, setPresentToSearch] = useState('');
  const [presentThroughSearch, setPresentThroughSearch] = useState('');
  const { options: presentToFieldOptions } =
    useSelector(getFieldByIdSelector(PresentationDetails.nominatedBank)) ?? {};
  const { options: presentThroughFieldOptions } =
    useSelector(getFieldByIdSelector(PresentationDetails.presentThrough)) ?? {};
  const formValue = useSelector(getFormDataSelector);
  const selectedPresentThrough = formValue[PresentationDetails.presentThrough];
  const selectedPresentTo = formValue[PresentationDetails.nominatedBank];

  const presentToOptions = useMemo(
    () => ({
      options: rebuildOptions(presentToFieldOptions ?? [], {
        exclude: selectedPresentThrough,
        keyword: presentToSearch,
        readOnly
      }),
      clearSearch: () => {
        setPresentToSearch('');
      },
      search: (keyword: string) => {
        setPresentToSearch(keyword.trim());
      }
    }),
    [presentToFieldOptions, presentToSearch, readOnly, selectedPresentThrough]
  );

  const presentThroughOptions = useMemo(
    () => ({
      options: rebuildOptions(presentThroughFieldOptions ?? [], {
        exclude: selectedPresentTo,
        keyword: presentThroughSearch,
        readOnly
      }),
      clearSearch: () => {
        setPresentToSearch('');
      },
      search: (keyword: string) => {
        setPresentThroughSearch(keyword.trim());
      }
    }),
    [
      presentThroughFieldOptions,
      presentThroughSearch,
      readOnly,
      selectedPresentTo
    ]
  );

  return {
    presentTo: presentToOptions,
    presentThrough: presentThroughOptions
  };
};

const usePresentationFieldProps = () => {
  const t = useAppI18nContext();
  const { presentTo, presentThrough } = usePresentationOptions();
  const presentToFieldProps = useMemo(() => {
    const { clearSearch, options, search } = presentTo;
    return {
      emptySearchMessage: t('text', { context: 'noMatches' }),
      options,
      onOpen: clearSearch,
      onSearch: search
    };
  }, [presentTo, t]);
  const presentThroughFieldProps = useMemo(() => {
    const { clearSearch, options, search } = presentThrough;
    return {
      clear: {
        label: t('clear', { context: PresentationDetails.presentThrough })
      },
      emptySearchMessage: t('text', { context: 'noMatches' }),
      options,
      onOpen: clearSearch,
      onSearch: search
    };
  }, [presentThrough, t]);

  return {
    presentToFieldProps,
    presentThroughFieldProps
  };
};

const MaturityDateField = () => {
  const t = useAppI18nContext();
  const maturityDateFormValue =
    useSelector(getFormDataSelector)[PresentationDetails.maturityDate];
  const value = useMemo(
    () =>
      maturityDateFormValue
        ? formatDateTime(maturityDateFormValue, DateTimeFormat.ShortDate)
        : t('defaultValue', {
            context: PresentationDetails.maturityDate
          }),
    [maturityDateFormValue, t]
  );
  return (
    <FieldText
      label={t('field', {
        context: PresentationDetails.maturityDate
      })}
      value={value}
    />
  );
};

type DetailsProps = { preview?: boolean; isSwiftToggle: boolean };
const Details = ({ preview, isSwiftToggle }: DetailsProps) => {
  const { readOnly } = useContext(FormContext);
  const { issuerRef } = useSelector(getDPParticipantDetailsSelector) || {};
  const dpEntity = useSelector(getDPEntitySelector);
  const currencyCode = useSelector(getLocCurrencySelector);
  const t = useAppI18nContext();
  const { presentThrough: presentThroughAlert, presentTo: presentToAlert } =
    useLowerPartyVersionAlert();

  const { presentThroughFieldProps, presentToFieldProps } =
    usePresentationFieldProps();

  const additionalBankFields = useAdditionalBankFields(preview);

  return (
    <FormPanel title={t('title', { context: 'presentationDetails' })}>
      <FormPanelContent>
        <div>
          <FieldText
            label={t('field', {
              context: 'presentationDetails:issuingReference'
            })}
            value={issuerRef}
          />
          {isSwiftToggle && (
            <TagContainer
              left="260px"
              style={{ width: 'fit-content' }}
              bottom="81%"
            >
              <Tags
                text={t('common.label.documentaryCreditNumber')}
                fontWeight={fontWeights.semiBold}
                number="20"
              />
            </TagContainer>
          )}
        </div>
        <FieldText
          label={t('field', {
            context: PresentationDetails.presentationDate
          })}
          value={
            dpEntity?._data?.presentationDate
              ? formatDateTime(
                  dpEntity?._data?.presentationDate,
                  DateTimeFormat.ShortDate
                )
              : t('defaultValue', {
                  context: PresentationDetails.presentationDate
                })
          }
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={PresentationDetails.amountDrawn}
          fieldProps={{ code: currencyCode }}
        />
        <MaturityDateField />
      </FormPanelContent>
      <FormPanelContent alerts={presentToAlert}>
        <FormField
          name={PresentationDetails.nominatedBank}
          fieldProps={presentToFieldProps}
        />
        {null}
      </FormPanelContent>
      {additionalBankFields.presentTo && (
        <FormPanelContent>
          <FormField
            name={PresentationDetails.nominatedBankRefNo}
            fieldProps={additionalBankFields.fieldProps.presentTo.ref}
          />
          <FormField
            name={PresentationDetails.nominatedBankAddress}
            fieldProps={additionalBankFields.fieldProps.presentTo.address}
          />
        </FormPanelContent>
      )}
      <FormPanelContent
        alerts={presentThroughAlert}
        separator={!additionalBankFields.presentThrough && readOnly}
      >
        <FormField
          name={PresentationDetails.presentThrough}
          fieldProps={presentThroughFieldProps}
        />
        {null}
      </FormPanelContent>
      {additionalBankFields.presentThrough && (
        <FormPanelContent separator={readOnly}>
          <FormField
            name={PresentationDetails.presentThroughRefNo}
            fieldProps={additionalBankFields.fieldProps.presentThrough.ref}
          />
          <FormField
            name={PresentationDetails.presentThroughAddress}
            fieldProps={additionalBankFields.fieldProps.presentThrough.address}
          />
        </FormPanelContent>
      )}
      <MoreDetails isSwiftToggle={isSwiftToggle} />
    </FormPanel>
  );
};

export default Details;
