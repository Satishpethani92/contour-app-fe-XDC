import React from 'react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  FormPanelContent,
  FormField,
  FieldFiles
} from 'src/appv2/components/Form';
import { UserParty, Confirmation } from 'src/types';
import { Banks, Sections } from '../../form';
import {
  useFormParty,
  useFormOptions,
  useFormValue,
  useFormReadOnly,
  useFormSectionAlerts
} from '../../hooks';
import useFormUI from '../../hooks/useFormUI';
import { useAppI18nContext } from '../../i18n';
import { formTypeSelector } from '../../redux';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

interface FieldIssuingBankProps {
  isSwiftToggle: boolean;
}

const FieldIssuingBank = (props: FieldIssuingBankProps) => {
  const { fieldReadOnly } = useFormReadOnly();
  const t = useAppI18nContext();
  const { formValue, setFormValue } = useFormValue();
  const isFormTypeApply = useSelector(formTypeSelector);
  const { isFieldHidden } = useFormUI();
  const {
    formPartyKeys: {
      issuingBank,
      advisingBank,
      availableWithBank,
      confirmingBank
    },
    setPartyFormValue,
    resetPartyFormValue,
    setFormVersion
  } = useFormParty();
  const issuingBankOptions = useFormOptions([
    'issuingBankOptions',
    'x500',
    'name',
    [[confirmingBank.x500]]
  ]);
  const alerts = useFormSectionAlerts(Sections.banks, [issuingBank]);

  const renderIssuerDetails = useMemo(() => {
    if (isFormTypeApply) {
      return (
        <>
          {formValue[Banks.issuedLCAttachments]?.length > 0 &&
            !isFieldHidden(Banks.issuedLCAttachments) && (
              <FormPanelContent>
                <FieldFiles name={Banks.issuedLCAttachments} disabled />
              </FormPanelContent>
            )}
          {formValue[Banks.issuedAttachmentDetails] &&
            !isFieldHidden(Banks.issuedAttachmentDetails) && (
              <FormPanelContent>
                <FormField name={Banks.issuedAttachmentDetails} />
              </FormPanelContent>
            )}
        </>
      );
    }
  }, [formValue, isFieldHidden, isFormTypeApply]);

  const renderAmendmentIssuerDetails = useMemo(() => {
    if (isFormTypeApply) {
      return (
        <>
          {formValue[Banks.amendmentIssuedAttachments]?.length > 0 && (
            <FormPanelContent>
              <FieldFiles name={Banks.amendmentIssuedAttachments} disabled />
            </FormPanelContent>
          )}
          {formValue[Banks.amendmentIssuedAttachmentDetails] && (
            <FormPanelContent>
              <FormField name={Banks.amendmentIssuedAttachmentDetails} />
            </FormPanelContent>
          )}
        </>
      );
    }
  }, [formValue, isFormTypeApply]);

  return (
    <>
      <FormPanelContent alerts={alerts?.[issuingBank.x500]}>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField
            name={issuingBank.x500}
            fieldProps={{
              required: true,
              readOnly: fieldReadOnly(issuingBank.x500),
              placeholder: t('common.placeholder.pleaseSelect'),
              options: issuingBankOptions.options,
              onChange: (selected: string) => {
                setPartyFormValue(
                  UserParty.issuingBank,
                  selected,
                  issuingBankOptions.state
                );
                if (
                  [
                    formValue[advisingBank.x500],
                    formValue[availableWithBank.x500]
                  ].includes(selected)
                ) {
                  setFormValue({ [Banks.confirmation]: Confirmation.WITHOUT });
                  resetPartyFormValue([UserParty.confirmingBank]);
                }
                setFormVersion({ [UserParty.issuingBank]: selected });
              },
              config: {
                onSearch: issuingBankOptions.search
              }
            }}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="120px"
              style={{ width: 'fit-content' }}
              bottom="83%"
            >
              <Tags
                text={t('common.label.applicantBank')}
                fontWeight={fontWeights.semiBold}
                number="51a"
              />
            </TagContainer>
          )}
        </div>
        <FormField name={issuingBank.legalName} />
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={issuingBank.lei} />
        <FormField name={issuingBank.swiftbei} />
      </FormPanelContent>
      <FormPanelContent>
        <FormField
          name={issuingBank.address}
          fieldProps={{
            required: true,
            readOnly: fieldReadOnly(issuingBank.address)
          }}
        />
        {formValue[Banks.issuedLCRef] && <FormField name={Banks.issuedLCRef} />}
      </FormPanelContent>
      {renderIssuerDetails}
      {renderAmendmentIssuerDetails}
    </>
  );
};

export default FieldIssuingBank;
