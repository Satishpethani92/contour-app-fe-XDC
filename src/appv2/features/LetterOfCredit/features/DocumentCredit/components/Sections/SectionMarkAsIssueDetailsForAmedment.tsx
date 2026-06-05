import React from 'react';
import {
  FieldFiles,
  FormField,
  FormPanel,
  FormPanelContent,
  validator
} from 'src/appv2/components/Form';
import { MarkAsIssueAmendmentDetails, Sections } from '../../form';
import {
  useFormUpload,
  useFormValue,
  useGenerateOptionsConfig
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import moment from 'moment-timezone';
import {
  getDefaultSystemTimeZone,
  getListOfTimeZones,
  getOffsetTimeZoneStringFromTimezone,
  DateTimeFormat
} from 'src/appv2/utils/moment';
import { useSelector } from 'react-redux';
import { issuedAmendmentsNumbersSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useEffect } from 'react';
import { Optional } from 'src/appv2/utils/optional';

type SectionMarkAsIssueDetailsForAmedmentProps = {
  readOnly?: boolean;
};

const SectionMarkAsIssueDetailsForAmedment = (
  props: SectionMarkAsIssueDetailsForAmedmentProps
) => {
  const t = useAppI18nContext();
  const timezonesOptions = useGenerateOptionsConfig(getListOfTimeZones());
  const issuedAmendmentNumbers = useSelector(issuedAmendmentsNumbersSelector);

  const formFilesUpload = useFormUpload(
    MarkAsIssueAmendmentDetails.attachments
  );

  const { setFormValue, formValue } = useFormValue();
  useEffect(() => {
    if (!formValue[MarkAsIssueAmendmentDetails.timezoneId]) {
      setFormValue({
        [MarkAsIssueAmendmentDetails.timezoneId]: getDefaultSystemTimeZone()
      });
    }
    const timezoneOpt = Optional.ofNullable(
      formValue[MarkAsIssueAmendmentDetails.timezoneId]
    );
    const timestampOpt = Optional.ofNullable(
      formValue[MarkAsIssueAmendmentDetails.issuanceDatetime] ?? null
    ).map((v: string) => moment(v, DateTimeFormat.ShortDateAndTime));
    Optional.zip(
      timezoneOpt,
      timestampOpt,
      getOffsetTimeZoneStringFromTimezone
    ).ifPresent(timzeoneWithOffset => {
      if (
        timzeoneWithOffset !==
        formValue[MarkAsIssueAmendmentDetails.issuanceTzWithOffset]
      ) {
        setFormValue({
          [MarkAsIssueAmendmentDetails.issuanceTzWithOffset]: timzeoneWithOffset
        });
      }
    });
  }, [setFormValue, formValue]);

  return (
    <FormPanel
      title={t('section', {
        context: Sections.amendmentMarkAsIssuerDetails
      })}
      {...props}
    >
      <FormPanelContent>
        <FormField
          name={MarkAsIssueAmendmentDetails.numberOfAmendment}
          fieldProps={{
            validation: [
              validator(
                (value?: any) => issuedAmendmentNumbers.includes(value),
                'validation_duplicateAmendmentNumber'
              )
            ]
          }}
        />
        <></>
      </FormPanelContent>
      <FormPanelContent>
        {props.readOnly ? (
          <FormField name={MarkAsIssueAmendmentDetails.issuanceTzWithOffset} />
        ) : (
          <FormField
            name={MarkAsIssueAmendmentDetails.timezoneId}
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
        <FormField name={MarkAsIssueAmendmentDetails.issuanceDatetime} />
      </FormPanelContent>
      <FormPanelContent>
        <FieldFiles
          name={MarkAsIssueAmendmentDetails.attachments}
          {...formFilesUpload.filesDefaultConfig}
          alert={formFilesUpload.alerts}
          errors={formFilesUpload.errors}
          onChange={formFilesUpload.defaultOnChangeCallback}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={MarkAsIssueAmendmentDetails.attachmentDetails} />
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionMarkAsIssueDetailsForAmedment;
