import React from 'react';
import { Text } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import {
  FieldText,
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { locApplicationSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { locAppStateVersion } from 'src/appv2/utils/api/locApplicationState';
import {
  DateTimeFormat,
  formatDateTime,
  isDate1AfterDate2,
  toIsoString
} from 'src/appv2/utils/moment';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { ApplicableRules } from 'src/types';
import { KeyTerms, Sections } from '../../form';
import {
  useFormOptions,
  useFormReadOnly,
  useFormValidation,
  useFormValue
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import { formVersionSelector } from '../../redux';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

type SectionKeyTermsProps = {
  readOnly?: boolean;
  isSwiftToggle: boolean;
};

const SectionKeyTerms = (props: SectionKeyTermsProps) => {
  const t = useAppI18nContext();
  const applicableRulesOptions = useFormOptions(['applicableRulesOptions']);
  const { formValue, setFormValue } = useFormValue();
  const { emptyValidation, requiredValidation } = useFormValidation();
  const { fieldReadOnly } = useFormReadOnly();
  const locApp = useSelector(locApplicationSelector);
  const version = locAppStateVersion(locApp);
  const formVersion = useSelector(formVersionSelector);

  const isApplicationWithIssuingBank =
    locApp?._data?.nextPartyToRespond !== undefined &&
    locApp?._data?.nextPartyToRespond ===
      locApp?._data?.partiesFromStates?.issuer;
  const hasIssuingBankResponded =
    locApp?._data?.lcResponse.issuer !== null &&
    locApp?._data?.lcResponse.issuer !== undefined;

  const applicationTimestampCompatible = isVersionCompatible(
    Feature.ApplicationTimestamp,
    version ?? formVersion
  );

  const expiryDateOverrideConfig = useMemo(() => {
    const expired = formValue[KeyTerms.expiryDate];
    const isExpiredDateReadOnly = fieldReadOnly(KeyTerms.expiryDate);
    if (
      !isExpiredDateReadOnly &&
      expired &&
      isDate1AfterDate2(toIsoString(), expired, 'day')
    ) {
      return {
        config: {
          calendarProps: {
            bounds: [toIsoString(expired), toIsoString(null, '+3', 'y')],
            disabled: [[toIsoString(expired), toIsoString(null, '-1', 'day')]],
            reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
          }
        }
      };
    }
  }, [fieldReadOnly, formValue]);

  const renderIssuerDetails = useMemo(() => {
    if (formValue[KeyTerms.issueDateAndTime]) {
      return (
        <FormPanelContent>
          <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
            <FormField name={KeyTerms.issueDateAndTime} />
            {props.isSwiftToggle && (
              <TagContainer
                left="168px"
                style={{ width: 'fit-content' }}
                bottom="82%"
              >
                <Tags
                  text={t('common.label.dateOfIssue')}
                  fontWeight={fontWeights.semiBold}
                  number="31C"
                />
              </TagContainer>
            )}
          </div>
          <FormField name={KeyTerms.issuedTimeZone} />
        </FormPanelContent>
      );
    }
  }, [formValue, props.isSwiftToggle, t]);

  const renderAmendmentIssuerDetails = useMemo(() => {
    if (formValue[KeyTerms.amendmentIssueDateAndTime]) {
      return (
        <FormPanelContent>
          <FormField name={KeyTerms.amendmentIssueDateAndTime} />
          <FormField name={KeyTerms.amendmentIssuedTimeZone} />
        </FormPanelContent>
      );
    }
  }, [formValue]);

  const applicationDateTimeStampValue = (() => {
    switch (true) {
      case applicationTimestampCompatible &&
        formValue[KeyTerms.applicationTimestamp]:
        return formatDateTime(
          formValue[KeyTerms.applicationTimestamp],
          DateTimeFormat.ShortDate
        );
      case !applicationTimestampCompatible ||
        isApplicationWithIssuingBank ||
        hasIssuingBankResponded:
        return formValue[KeyTerms.applicationDate];
      default:
        return '';
    }
  })();

  return (
    <FormPanel title={t('section', { context: Sections.keyTerms })} {...props}>
      <FormPanelContent>
        <FormField
          name={
            applicationTimestampCompatible
              ? KeyTerms.applicationTimestamp
              : KeyTerms.applicationDate
          }
          fieldProps={{
            noValuePlaceholder: t('placeholder_applicationDate'),
            value: applicationDateTimeStampValue
          }}
        />
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField name={KeyTerms.formOfDc} />
          {props.isSwiftToggle && (
            <TagContainer
              left="215px"
              style={{ width: 'fit-content' }}
              bottom="81%"
            >
              <Tags
                text={t('common.label.FormOfDc')}
                fontWeight={fontWeights.semiBold}
                number="40A"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={KeyTerms.applicableRules}
            fieldProps={{
              placeholder: t('common.placeholder.pleaseSelect'),
              options: applicableRulesOptions.options,
              validation: emptyValidation,
              onChange: (selected: string) => {
                if (selected !== ApplicableRules.OTHER) {
                  setFormValue({
                    [KeyTerms.otherApplicableRules]: ''
                  });
                }
              }
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="134px"
              style={{ width: 'fit-content' }}
              bottom="82%"
            >
              <Tags
                text={t('common.LcForm.label.applicableRules')}
                fontWeight={fontWeights.semiBold}
                number="40E"
              />
            </TagContainer>
          )}
        </div>
        {formValue[KeyTerms.applicableRules] === ApplicableRules.OTHER && (
          <FormField
            name={KeyTerms.otherApplicableRules}
            fieldProps={{ validation: emptyValidation }}
          />
        )}
      </FormPanelContent>
      <FormPanelContent>
        <>
          <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
            <FormField
              name={KeyTerms.amount}
              fieldProps={{
                validation: requiredValidation,
                code: fieldReadOnly(KeyTerms.amount)
                  ? formValue[KeyTerms.amountCode]
                  : undefined,
                resetCodeOnEmptyAmount: false
              }}
            />

            {props.isSwiftToggle && (
              <TagContainer
                left="76px"
                style={{ width: 'fit-content' }}
                bottom="82%"
              >
                <Tags
                  text={t('common.LcForm.label.currencyCodeAmount')}
                  fontWeight={fontWeights.semiBold}
                  number="32B"
                />
              </TagContainer>
            )}
          </div>

          <FormField name={KeyTerms.amountCode} />
        </>
        <FieldText label={t('field', { context: 'tolerance' })}>
          <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
            <FormPanelContent>
              <FormField
                name={KeyTerms.toleranceMin}
                margin="none"
                fieldProps={{
                  config: {
                    icons: { left: <Text>+</Text> }
                  }
                }}
              />
              <FormField
                name={KeyTerms.toleranceMax}
                margin="none"
                fieldProps={{
                  config: {
                    icons: { left: <Text>-</Text> }
                  }
                }}
              />
            </FormPanelContent>
            {props.isSwiftToggle && (
              <TagContainer
                left="162px"
                bottom="110%"
                style={{ width: 'fit-content' }}
              >
                <Tags
                  text={t(
                    'common.LcForm.label.percentageCreditAmountTolerance'
                  )}
                  fontWeight={fontWeights.semiBold}
                  number="39A"
                />
              </TagContainer>
            )}
          </div>
        </FieldText>
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField name={KeyTerms.additionalAmountsCovered} />
          {props.isSwiftToggle && (
            <TagContainer
              left="278px"
              bottom="84%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.additionalAmountsCoveredSwift')}
                fontWeight={fontWeights.semiBold}
                number="39C"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={KeyTerms.expiryDate}
            fieldProps={{
              validation: requiredValidation,
              ...expiryDateOverrideConfig
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="106px"
              bottom="83%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.DateAndPlaceOfExpiry')}
                fontWeight={fontWeights.semiBold}
                number="31D"
              />
            </TagContainer>
          )}
        </div>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={KeyTerms.placePresentation}
            fieldProps={{ validation: requiredValidation }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="108px"
              bottom="83%"
              style={{ width: 'fit-content' }}
            >
              <Tags
                text={t('common.LcForm.label.DateAndPlaceOfExpiry')}
                fontWeight={fontWeights.semiBold}
                number="31D"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      {renderIssuerDetails}
      {renderAmendmentIssuerDetails}
    </FormPanel>
  );
};

export default SectionKeyTerms;
