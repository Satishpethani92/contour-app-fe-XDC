import React from 'react';
import {
  FieldFiles,
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { MarkAsIssueBankDetails, Sections } from '../../form';
import {
  useFormStatus,
  useFormUpload,
  useFormValidation,
  useFormValue,
  useGenerateOptionsConfig
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import {
  getListOfTimeZones,
  getDefaultSystemTimeZone
} from 'src/appv2/utils/moment';
import { useEffect } from 'react';
import { Optional } from 'src/appv2/utils/optional';
import moment from 'moment-timezone';
import {
  DateTimeFormat,
  getOffsetTimeZoneStringFromTimezone
} from 'src/appv2/utils/moment';

type SectionBankDetailsAndMarkAsIssuerDetailsProps = {
  readOnly?: boolean;
};

const SectionBankDetailsAndMarkAsIssuerDetails = (
  props: SectionBankDetailsAndMarkAsIssuerDetailsProps
) => {
  const t = useAppI18nContext();
  const { emptyValidation } = useFormValidation();
  const { stateType } = useFormStatus();
  const timezonesOptions = useGenerateOptionsConfig(getListOfTimeZones());

  const { setFormValue, formValue } = useFormValue();
  useEffect(() => {
    if (!formValue[MarkAsIssueBankDetails.timezoneOfIssuance]) {
      setFormValue({
        [MarkAsIssueBankDetails.timezoneOfIssuance]: getDefaultSystemTimeZone()
      });
    }
    const timezoneOpt = Optional.ofNullable(
      formValue[MarkAsIssueBankDetails.timezoneOfIssuance]
    );
    const timestampOpt = Optional.ofNullable(
      formValue[MarkAsIssueBankDetails.dateAndTimeOfIssuance] ?? null
    ).map((v: string) => moment(v, DateTimeFormat.ShortDateAndTime));
    Optional.zip(
      timezoneOpt,
      timestampOpt,
      getOffsetTimeZoneStringFromTimezone
    ).ifPresent(timzeoneWithOffset => {
      if (
        timzeoneWithOffset !==
        formValue[MarkAsIssueBankDetails.issuanceTzWithOffset]
      ) {
        setFormValue({
          [MarkAsIssueBankDetails.issuanceTzWithOffset]: timzeoneWithOffset
        });
      }
    });
  }, [setFormValue, formValue]);
  const formFilesUpload = useFormUpload(MarkAsIssueBankDetails.files);
  return (
    <FormPanel
      title={t('section', {
        context: Sections.bankDetailsAndMarkAsIsserDetails
      })}
      description={
        props.readOnly
          ? undefined
          : t('sectionText', {
              context: Sections.bankDetailsAndMarkAsIsserDetails
            })
      }
      {...props}
    >
      {stateType?.LOCApplicationState && (
        <FormPanelContent>
          <FormField
            name={MarkAsIssueBankDetails.issuedLCRef}
            fieldProps={{ validation: emptyValidation }}
          />
          <></>
        </FormPanelContent>
      )}
      <FormPanelContent>
        {props.readOnly ? (
          <FormField name={MarkAsIssueBankDetails.issuanceTzWithOffset} />
        ) : (
          <FormField
            name={MarkAsIssueBankDetails.timezoneOfIssuance}
            fieldProps={
              props.readOnly
                ? undefined
                : {
                    options: timezonesOptions.options,
                    config: {
                      onSearch: timezonesOptions.search
                    }
                  }
            }
          />
        )}
        <FormField name={MarkAsIssueBankDetails.dateAndTimeOfIssuance} />
      </FormPanelContent>
      <FormPanelContent>
        <FieldFiles
          name={MarkAsIssueBankDetails.files}
          {...formFilesUpload.filesDefaultConfig}
          alert={formFilesUpload.alerts}
          errors={formFilesUpload.errors}
          onChange={formFilesUpload.defaultOnChangeCallback}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={MarkAsIssueBankDetails.issuerClause} />
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionBankDetailsAndMarkAsIssuerDetails;
