import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  ModalElement,
  toast
} from '@contour/ui-templates/components';
import {
  Form,
  Field,
  FormFieldType,
  getOptions,
  FormPanelContent
} from 'src/appv2/components/Form';
import { useAppI18nContext } from './i18n';
import { isEmpty } from 'src/appv2/utils/validation';
import {
  composeDraftMessageSelector,
  CreateMessageFields,
  CreateMessageTemplateType,
  fetchAllTypesOfMessages,
  isEditingDraftMessageFromFormSelector,
  messageToSelector,
  resetComposeMessage,
  selectThread,
  sendMessage
} from './redux';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import {
  useMessageTypeOptions,
  useMessageTemplateFormFields,
  initialCommonFieldsState
} from './hooks';
import { MessageType, Product, ProductType } from 'src/types';
import useAttachment from './hooks/useAttachment';
import Attachments from './components/CreateMessage/Attachments/Attachments';
import CreateMessageActions from './components/CreateMessage/Actions/CreateMessageActions';
import useSendMessageLabel from './hooks/useSendMessageLabel';
import useFormAction from './hooks/useFormAction';
import { OneModal } from '@contour/ui-templates';
import { useLocation } from 'react-router-dom';

const CreateMessageForm = () => {
  const t = useAppI18nContext();
  const location = useLocation();
  const [dispatch, pending] = useAppDispatch();
  const recipientsOptionsList = useSelector(messageToSelector);
  const isEditingDraftMessage = useSelector(
    isEditingDraftMessageFromFormSelector
  );
  const draftMessage = useSelector(composeDraftMessageSelector);
  const queryParams = new URLSearchParams(location.search);
  const productAccess =
    (queryParams.get('type') as ProductType) ?? Product.DC_IMPORT;

  const allowedMessageTypes = useMessageTypeOptions();
  const {
    formValue,
    setFormValue,
    getMessageTemplateComponent,
    isHavingComposeMessageValues
  } = useMessageTemplateFormFields(draftMessage);

  const [formValueToUpdate, setFormValueToUpdate] =
    useState<CreateMessageFields<CreateMessageTemplateType>>(formValue);

  const havingValues: boolean = isHavingComposeMessageValues();
  const {
    attachments,
    add,
    remove,
    fileSizeError,
    uploadAttachments,
    uploadingAttachment
  } = useAttachment(draftMessage?.attachmentsToUI);
  const [, sendToast] = useSendMessageLabel();
  const { formRef, checkFormValidity, triggerFormSubmitModal } =
    useFormAction();

  const modalRef = useRef<ModalElement>();

  const options = useMemo(
    () =>
      getOptions(allowedMessageTypes, undefined, undefined, t, {
        key: 'messageType'
      }),
    [allowedMessageTypes, t]
  );

  const submitMessage = useCallback(
    async (finalAction: (args: any) => any) => {
      try {
        const { data, error } = await uploadAttachments();
        if (error) {
          return;
        }

        await dispatch(
          finalAction({
            attachments: data
          })
        );
        await dispatch(fetchAllTypesOfMessages());
        await dispatch(selectThread());
        toast.success({
          title: sendToast
        });
      } catch (err) {
        toast.error({
          title: t('sendMessageToast', {
            context: 'error'
          })
        });
      }
    },
    [dispatch, sendToast, t, uploadAttachments]
  );

  const handleChangeFormValues = useCallback(
    (nextValue: CreateMessageFields<CreateMessageTemplateType>) => {
      if (formValue.type && havingValues && formValue.type !== nextValue.type) {
        modalRef.current?.open();
        setFormValueToUpdate({
          ...initialCommonFieldsState,
          type: nextValue.type,
          productAccess
        });
      } else {
        setFormValue({ ...nextValue, productAccess });
      }
    },
    [formValue, havingValues, setFormValue, productAccess]
  );

  return (
    <Form
      ref={formRef}
      value={formValue}
      validate="submit"
      onChange={handleChangeFormValues}
      onSubmit={triggerFormSubmitModal}
    >
      <CreateMessageActions
        triggerSubmitModal={checkFormValidity}
        onSubmit={() =>
          submitMessage(
            (extraArgs: CreateMessageFields<CreateMessageTemplateType>) =>
              sendMessage({
                ...formValue,
                ...extraArgs
              })
          )
        }
        onAttach={add}
        onDiscard={() => {
          dispatch(resetComposeMessage());
          toast.success({
            title: t('discardMessageToast', { context: 'success' })
          });
        }}
        canAttach={formValue.type === MessageType.GENERAL}
        loading={uploadingAttachment || pending}
        formValue={formValue}
      />
      <Attachments
        fileSizeError={fileSizeError}
        attachments={attachments}
        onRemove={remove}
      />
      <Box pad="large" flex direction="column" overflow="visible">
        <Grid columns={['30%', '35%', 'auto']} justifyContent="between">
          <Field
            margin="none"
            input={{
              label: t('messageType'),
              name: 'type',
              options,
              placeholder: t('selectPlaceholder'),
              type: FormFieldType.Select,
              clear: false,
              onChange: () => formRef.current?.reset?.(),
              validate: type =>
                isEmpty(type)
                  ? t('messageFormRequired', {
                      type: t('messageType')
                    })
                  : undefined,
              disabled: isEditingDraftMessage
            }}
            autoFocus
            style={{ marginTop: '-20px' }}
          />
          <Field
            margin="none"
            input={{
              label: t('Skip Approval Process'),
              name: 'skipApprovalProcess',
              type: FormFieldType.CheckBox
            }}
            style={{ marginTop: '20px' }}
          />
        </Grid>
        <Field
          input={{
            type: FormFieldType.TextInput,
            name: 'subject',
            label: t('subject'),
            placeholder: t('subject'),
            validate: subject =>
              isEmpty(subject)
                ? t('messageFormRequired', {
                    type: t('subject')
                  })
                : undefined,
            disabled: formValue.type !== MessageType.GENERAL
          }}
          style={{ marginTop: '20px' }}
        />
        <FormPanelContent separator>
          <Field
            input={{
              label: t('to'),
              name: 'to',
              options: recipientsOptionsList,
              placeholder: t('recipients'),
              type: FormFieldType.TagInput,
              validate: value =>
                isEmpty(value)
                  ? t('messageFormRequired', {
                      type: t('to')
                    })
                  : undefined,
              disabled: formValue.type === MessageType.LC_CANCELLATION_REQUEST
            }}
          />
        </FormPanelContent>
        {getMessageTemplateComponent()}
      </Box>
      <OneModal ref={modalRef} containerProps={{ width: '560px' }}>
        {{
          header: t('messageType:changeMessageType', { context: 'title' }),
          body: t('messageType:changeMessageType', { context: 'body' }),
          action: (
            <Button
              primary
              label={t('createMessageActionBtn', {
                context: 'changeMessageType'
              })}
              onClick={() => {
                setFormValue(formValueToUpdate);
                modalRef.current?.close?.();
              }}
            />
          )
        }}
      </OneModal>
    </Form>
  );
};

export default CreateMessageForm;
