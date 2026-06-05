import React from 'react';
import { ComponentType, useCallback, useEffect, useState } from 'react';
import {
  GeneralMessageState,
  Identity,
  Message,
  MessageStateToTypeMap,
  MessageType,
  MessageTypeType,
  Nullable,
  Optional,
  Parties,
  Product
} from 'src/types';
import {
  AuthorisationToPayFields,
  CreateMessageFields,
  CreateMessageTemplateType,
  draftMessageRecipientsSelector,
  isEditingDraftMessageFromFormSelector,
  messageToSelector,
  NoticeOfDiscrepancyFields
} from '../redux';
import { useAppI18nContext } from '../i18n';
import { useSelector } from 'react-redux';
import {
  AdviceForDischargeTemplate,
  AdviceForRefusalTemplate,
  AdviceOfReimbursementTemplate,
  AuthorizationToPayTemplate,
  BillOfInstructionTemplate,
  CancellationTemplate,
  GeneralMessageTemplate,
  NoticeOfDiscrepancyTemplate
} from '../components/MessageTemplates';
import { getOptions } from 'src/appv2/components/Form';
import {
  locApplicationSelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { locAppStateData } from 'src/appv2/utils/api/locApplicationState';
import { getLcReceivers } from '../api/transformMessage';
import { isEmpty } from 'src/appv2/utils/validation';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';

export type ViewStructuredMessageTemplateExtraProps = {
  readOnly?: boolean;
  charges?: {
    toAdd?: boolean;
    toDeduct?: boolean;
  };
  updateFormValue?: (value: Optional<CreateMessageTemplateType>) => void;
};

export const initialCommonFieldsState = {
  type: MessageType.GENERAL,
  subject: '',
  to: [],
  message: '',
  subjectI18Key: '',
  skipApprovalProcess: false,
  productAccess: Product.DC_IMPORT
};

const messageTemplatesMap: {
  [keyof in MessageTypeType]: ComponentType<ViewStructuredMessageTemplateExtraProps>;
} = {
  [MessageType.LC_CANCELLATION_REQUEST]: CancellationTemplate,
  [MessageType.GENERAL]: GeneralMessageTemplate,
  [MessageType.NOTICE_DISCREPANCY]: NoticeOfDiscrepancyTemplate,
  [MessageType.ADVICE_REFUSAL]: AdviceForRefusalTemplate,
  [MessageType.ADVICE_REIMBURSMENT_PAYMENT]: AdviceOfReimbursementTemplate,
  [MessageType.AUTHORISATION_PAYMENT]: AuthorizationToPayTemplate,
  [MessageType.BILL_INSTRUCTIONS]: BillOfInstructionTemplate,
  [MessageType.ADVICE_DISCHARGE]: AdviceForDischargeTemplate
};

/**
 * To Support Backward Compatibility with nodes/identities who are in old versions.
 * @todo: refactor later and keep one subject key and i18n key as same
 */

const messageTypeAndSubjectI18nKeyMap = {
  [MessageType.ADVICE_DISCHARGE]:
    'features.P2P.formOptions.dp.option.adviceOfDischarge',
  [MessageType.ADVICE_REIMBURSMENT_PAYMENT]:
    'features.P2P.formOptions.dp.option.adviceOfReimbursementOrPayment',
  [MessageType.ADVICE_REFUSAL]:
    'features.P2P.formOptions.dp.option.adviceOfRefusal',
  [MessageType.BILL_INSTRUCTIONS]:
    'features.P2P.formOptions.dp.option.billInstructions',
  [MessageType.NOTICE_DISCREPANCY]:
    'features.P2P.formOptions.dp.option.noticeOfDiscrepancy',
  [MessageType.AUTHORISATION_PAYMENT]:
    'features.P2P.formOptions.dp.option.authorisationToPayAcceptOrNegotiate',
  [MessageType.LC_CANCELLATION_REQUEST]:
    'features.P2P.formOptions.dc.option.requestForCancellation'
};

export const useMessageTemplateFormFields = (
  draftMessage?: Nullable<Message<GeneralMessageState>>
) => {
  const draftRecipients = useSelector(draftMessageRecipientsSelector);
  const isEditingDraftMessage = useSelector(
    isEditingDraftMessageFromFormSelector
  );
  const contractVersion = useSelector(versionSelector);
  const locApp = useSelector(locApplicationSelector);
  const t = useAppI18nContext();
  const recipientsOptionsList = useSelector(messageToSelector);

  const setDraftMessage = useCallback(
    (value: Message<GeneralMessageState>) => {
      return {
        type: MessageStateToTypeMap[value.messageType],
        subject: t(value.UIMessageData.subject),
        to: getOptions(draftRecipients, 'party', 'displayName'),
        subjectI18Key: `messageType_${
          MessageStateToTypeMap[value.messageType]
        }`,
        message: value.UIMessageData.body,
        skipApprovalProcess: value.UIMessageData.skipApprovalProcess,
        productAccess: value.UIMessageData.productAccess,
        ...value.UIMessageData.props
      };
    },
    [draftRecipients, t]
  );

  const [formValue, setFormValue] = useState<
    CreateMessageFields<CreateMessageTemplateType>
  >(draftMessage ? setDraftMessage(draftMessage) : initialCommonFieldsState);

  const getCancellationRecipients = useCallback(() => {
    if (
      formValue.type &&
      formValue.type === MessageType.LC_CANCELLATION_REQUEST &&
      isVersionCompatible(Feature.UcpCancellation, contractVersion)
    ) {
      let partiesFromStates: Parties = locAppStateData(locApp)
        ?.partiesFromStates as Parties;

      if (partiesFromStates) {
        let cancellationRecipients: Identity[] = [
          'applicant',
          'beneficiary',
          'issuer'
        ];

        if (locAppStateData(locApp)?.confirmed) {
          cancellationRecipients = [
            ...cancellationRecipients,
            'confirmingBank'
          ];
        }

        Object.keys(partiesFromStates).forEach(key => {
          if (!cancellationRecipients.includes(key)) {
            partiesFromStates = {
              ...partiesFromStates,
              [key]: null
            };
          }
        });

        return getLcReceivers(partiesFromStates);
      }

      return [];
    }
    return recipientsOptionsList;
  }, [contractVersion, formValue.type, locApp, recipientsOptionsList]);

  useEffect(() => {
    if (!isEditingDraftMessage)
      switch (formValue.type) {
        case MessageType.GENERAL:
          return setFormValue({
            ...initialCommonFieldsState,
            type: formValue.type
          });

        case MessageType.LC_CANCELLATION_REQUEST:
          return setFormValue({
            ...formValue,
            to: getCancellationRecipients(),
            subject: t('messageType', { context: formValue.type }),
            subjectI18Key: messageTypeAndSubjectI18nKeyMap[formValue.type]
          });

        case MessageType.ADVICE_DISCHARGE:
        case MessageType.ADVICE_REIMBURSMENT_PAYMENT:
        case MessageType.ADVICE_REFUSAL:
        case MessageType.NOTICE_DISCREPANCY:
        case MessageType.AUTHORISATION_PAYMENT:
          return setFormValue({
            ...formValue,
            subject: t('messageType', { context: formValue.type }),
            subjectI18Key: messageTypeAndSubjectI18nKeyMap[formValue.type]
          });

        case MessageType.BILL_INSTRUCTIONS:
          return setFormValue({
            ...formValue,
            subject: t('messageType', { context: formValue.type }),
            subjectI18Key: messageTypeAndSubjectI18nKeyMap[formValue.type],
            settlementMethod: 'Settlement by payment'
          });

        default:
          return setFormValue({
            ...formValue,
            subject: formValue.type
              ? t('messageType', { context: formValue.type })
              : formValue.subject
          });
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValue.type]);

  const getMessageTemplateComponent = useCallback(() => {
    const Component =
      messageTemplatesMap[formValue.type ?? MessageType.GENERAL];
    let draftEditComponentProps = {};
    switch (formValue.type) {
      case MessageType.NOTICE_DISCREPANCY:
        const { chargesToAdd, chargesToDeduct } =
          formValue as NoticeOfDiscrepancyFields;
        draftEditComponentProps = {
          charges: {
            toAdd: chargesToAdd,
            toDeduct: chargesToDeduct
          },
          updateFormValue: (
            updatedFormValue: Optional<CreateMessageTemplateType>
          ) => setFormValue({ ...formValue, ...updatedFormValue })
        };
        break;
      case MessageType.AUTHORISATION_PAYMENT:
        draftEditComponentProps = {
          charges: {
            toDeduct: (formValue as AuthorisationToPayFields).chargesToDeduct
          },
          updateFormValue: (
            updatedFormValue: Optional<CreateMessageTemplateType>
          ) => setFormValue({ ...formValue, ...updatedFormValue })
        };
        break;
    }

    return <Component {...draftEditComponentProps} />;
  }, [formValue]);

  const isHavingComposeMessageValues = useCallback(() => {
    const valuesToCompare = {
      ...formValue
    };
    // We don't take "subjectI18Key", "subject" and "type" fields into account in comparision since they are fields with default values
    valuesToCompare.subjectI18Key = '';
    if (valuesToCompare.type !== MessageType.GENERAL) {
      valuesToCompare.subject = '';
    }

    return Object.entries(valuesToCompare).some(field => {
      if (field[0] !== 'type') {
        return isEmpty(field[1]) ? false : true;
      }
      return false;
    });
  }, [formValue]);

  return {
    formValue,
    setFormValue,
    getMessageTemplateComponent,
    isHavingComposeMessageValues
  };
};
