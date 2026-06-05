import React from 'react';
import { useContext } from 'react';
import { useSelector } from 'react-redux';
import {
  FieldText,
  FormContext,
  FormPanelCollapsible,
  FormPanelContent
} from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../../../i18n';
import { getDPParticipantDetailsSelector } from '../../../../redux';
import { useNominatedBankAddress } from './hooks';
import { Tags } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/components/DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';
import { TagContainer } from '../../DemandPresentationForm';

interface MoreDetailProps {
  isSwiftToggle: boolean;
}

const MoreDetails = (props: MoreDetailProps) => {
  const { readOnly } = useContext(FormContext);
  const participantsInfo = useSelector(getDPParticipantDetailsSelector);
  const t = useAppI18nContext();
  const nominatedBankAddress = useNominatedBankAddress();

  const content = (
    <>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FieldText
            label={t('field', { context: 'presentationDetails:applicant' })}
            value={participantsInfo.applicant}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="90px"
              style={{ width: 'fit-content' }}
              bottom="81%"
            >
              <Tags
                text={t('common.label.applicant')}
                fontWeight={fontWeights.semiBold}
                number="50"
              />
            </TagContainer>
          )}
        </div>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:applicantAddress'
          })}
          value={participantsInfo.applicantAddress}
        />
      </FormPanelContent>
      <FormPanelContent separator>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FieldText
            label={t('field', { context: 'presentationDetails:beneficiary' })}
            value={participantsInfo.beneficiary}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="102px"
              style={{ width: 'fit-content' }}
              bottom="81%"
            >
              <Tags
                text={t('common.label.beneficiary')}
                fontWeight={fontWeights.semiBold}
                number="59"
              />
            </TagContainer>
          )}
        </div>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:beneficiaryAddress'
          })}
          value={participantsInfo.beneficiaryAddress}
        />
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FieldText
            label={t('field', { context: 'presentationDetails:issuingBank' })}
            value={participantsInfo.issuer}
          />

          {props.isSwiftToggle && (
            <TagContainer
              left="120px"
              style={{ width: 'fit-content' }}
              bottom="81%"
            >
              <Tags
                text={t('common.label.applicantBank')}
                fontWeight={fontWeights.semiBold}
                number="51a"
              />
            </TagContainer>
          )}
        </div>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:issuingBankAddress'
          })}
          value={participantsInfo.issuerAddress}
        />
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FieldText
            label={t('field', {
              context: 'presentationDetails:issuingBankRef'
            })}
            value={participantsInfo.issuerRef}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="210px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t('common.label.documentaryCreditNumber')}
                fontWeight={fontWeights.semiBold}
                number="20"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FieldText
            label={t('field', {
              context: 'presentationDetails:confirmationParty'
            })}
            value={participantsInfo.confirmingBank}
          />
          {props.isSwiftToggle && (
            <TagContainer
              left="232px"
              style={{ width: 'fit-content' }}
              bottom="81%"
            >
              <Tags
                text={t('common.label.confirmingBankSwiftTag')}
                fontWeight={fontWeights.semiBold}
                number="58a"
              />
            </TagContainer>
          )}
        </div>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:confirmationPartyAddress'
          })}
          value={participantsInfo.confirmingBankAddress}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:confirmationPartyRef'
          })}
          value={participantsInfo.confirmingBankRef}
        />
        {null}
      </FormPanelContent>
      <FormPanelContent>
        <FieldText
          label={t('field', { context: 'presentationDetails:nominatedBank' })}
          value={participantsInfo.availableWithBank}
        />
        <FieldText
          label={t('field', {
            context: 'presentationDetails:nominatedBankAddress'
          })}
          value={nominatedBankAddress}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:nominatedBankRef'
          })}
          value={participantsInfo.availableWithBankRef}
        />
        {null}
      </FormPanelContent>
      <FormPanelContent>
        <FieldText
          label={t('field', { context: 'presentationDetails:advisingBank' })}
          value={participantsInfo.advisingBank}
        />
        <FieldText
          label={t('field', {
            context: 'presentationDetails:advisingBankAddress'
          })}
          value={participantsInfo.advisingBankAddress}
        />
      </FormPanelContent>
      <FormPanelContent>
        <FieldText
          label={t('field', {
            context: 'presentationDetails:advisingBankRef'
          })}
          value={participantsInfo.advisingBankRef}
        />
        {null}
      </FormPanelContent>
    </>
  );

  if (readOnly) {
    return content;
  }

  return (
    <FormPanelCollapsible
      label={t('action', { context: 'showDetails' })}
      altLabel={t('action', { context: 'hideDetails' })}
    >
      {content}
    </FormPanelCollapsible>
  );
};

export default MoreDetails;
