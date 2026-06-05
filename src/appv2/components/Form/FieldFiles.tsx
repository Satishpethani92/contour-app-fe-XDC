import React from 'react';
import {
  Alert,
  AlertProps,
  Box,
  BoxExtendedProps,
  Button,
  FileInput,
  FileInputExtendedProps,
  FormContext,
  FormField,
  FormFieldProps,
  Grid,
  Text
} from '@contour/ui-templates/components';
import { Close, DraftFill } from '@contour/ui-templates/icons';
import {
  ChangeEvent,
  memo,
  ReactNode,
  SetStateAction,
  useCallback,
  useContext,
  useMemo,
  useRef
} from 'react';
import {
  FormContext as FmCtx,
  usePanelContext
} from 'src/appv2/components/Form';
import { useAppI18nContext } from 'src/appv2/i18n';
import { fileOpen, formatFileSize, MimeType } from 'src/appv2/utils/file';
import { Attachment, AttachmentWithSubType, Nullable } from 'src/types';
import FieldError from './FieldError';

export type FileAttachmentFile = File | Attachment | AttachmentWithSubType;
export type FileAttachmentFileUI = {
  file: FileAttachmentFile;
  error?: string;
};

const Empty = memo(() => null);

/** @todo requested backend support for file size display */
const cardGridProps = {
  areas: [
    { name: 'icon', start: [0, 0], end: [0, 0] },
    { name: 'name', start: [1, 0], end: [1, 0] },
    { name: 'size', start: [1, 1], end: [1, 1] }
  ],
  columns: ['max-content', '1fr'],
  rows: ['min-content', 'min-content'],
  gap: 'xsmall'
};
type FileCardProps = {
  containerProps?: BoxExtendedProps;
  error?: ReactNode;
  file: FileAttachmentFile;
  onClick?: () => void;
};
const FileCard = ({ containerProps, error, file, onClick }: FileCardProps) => {
  const baseProps = useMemo(
    () =>
      ({
        direction: 'row',
        justify: 'between',
        border: error ? { color: 'errorRed' } : true,
        pad: 'small',
        round: 'xxsmall'
      } as BoxExtendedProps),
    [error]
  );
  const fileSizeDisplay = useMemo(
    () => (
      <Text color="steelGrey" gridArea="size">
        {formatFileSize(file.size)}
      </Text>
    ),
    [file]
  );
  const handleDownloadFile = useCallback(() => {
    fileOpen(file, MimeType.Pdf);
  }, [file]);

  return (
    <Box gap="small" width={{ max: '360px' }} {...containerProps}>
      <Box {...baseProps}>
        <Grid {...cardGridProps}>
          <Box gridArea="icon">
            <DraftFill />
          </Box>
          <Box gridArea="name" overflow="hidden">
            <Button
              label={<Text wordBreak="break-word">{file.name}</Text>}
              onClick={handleDownloadFile}
              plain
            />
          </Box>
          {fileSizeDisplay}
        </Grid>
        {onClick && <Button icon={<Close />} onClick={onClick} plain />}
      </Box>
      {error && <FieldError message={error} />}
    </Box>
  );
};

type FileListProps = Pick<
  FormFieldProps,
  'disabled' | 'label' | 'name' | 'placeholder' | 'validate'
> & {
  errors?: { [file: string]: ReactNode };
  onRemove?: (files: FileAttachmentFile) => void;
  value?: FileAttachmentFile[];
};
const FileList = ({
  disabled,
  errors,
  label: labelProp,
  name,
  onRemove,
  placeholder: placeholderProp,
  validate,
  value
}: FileListProps) => {
  const t = useAppI18nContext();
  const label = useMemo(
    () =>
      labelProp ||
      t('help', { context: 'attachments', count: value?.length || 0 }),
    [labelProp, t, value]
  );
  const placeholder = useMemo(
    () => placeholderProp || t('placeholder', { context: 'attachments' }),
    [placeholderProp, t]
  );
  const content = useMemo(() => {
    if (!(value && value.length)) return <Text>{placeholder}</Text>;
    return (
      <Grid columns={{ count: 'fill', size: '360px' }} gap="small">
        {value.map((file, i) => (
          <FileCard
            key={file instanceof File ? i : file.id}
            error={errors?.[file.name]}
            file={file}
            onClick={
              disabled
                ? undefined
                : () => {
                    onRemove && onRemove(file);
                  }
            }
          />
        ))}
      </Grid>
    );
  }, [disabled, errors, onRemove, placeholder, value]);

  if (!disabled && !value?.length) return null;
  return (
    <FormField
      contentProps={{ border: false }}
      focusIndicator={false}
      label={label}
      name={name}
      validate={validate}
    >
      {content}
    </FormField>
  );
};

type UserControlProps = Pick<
  FormFieldProps,
  'error' | 'info' | 'label' | 'name' | 'validate'
> &
  Pick<FileInputExtendedProps, 'accept' | 'messages'> & {
    onChange?: (files: FileAttachmentFile[]) => void;
  };
const UserControl = ({
  accept,
  error,
  info,
  label,
  messages,
  name,
  onChange,
  validate
}: UserControlProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleChange = useCallback(
    (ev: ChangeEvent<HTMLInputElement>) => {
      const files = ev.target.files;
      if (files?.length) {
        const fileArray: FileAttachmentFile[] = [];
        for (let i = 0; i < files.length; i++) {
          const file = files.item(i);
          file && fileArray.push(file);
        }
        onChange && onChange(fileArray);
        if (inputRef.current) {
          /** @todo probably need to look into proper fix. force file list to be empty to prevent issue removing file and re-adding it back */
          inputRef.current.value = '';
        }
      }
    },
    [onChange]
  );
  const forcedEmptyValue = useMemo(() => '', []);
  return (
    <FormField
      error={error}
      info={info}
      label={label}
      name={name}
      validate={validate}
    >
      <FileInput
        ref={inputRef}
        accept={accept}
        messages={messages}
        multiple
        onChange={handleChange}
        value={forcedEmptyValue}
      />
    </FormField>
  );
};

export type FieldFilesProps = Pick<
  FormFieldProps,
  'disabled' | 'name' | 'required'
> & {
  alert?: Nullable<AlertProps>;
  detailsProps?: FileListProps;
  errors?: { [file: string]: string };
  inputProps?: Omit<UserControlProps, 'onChange'>;
  memory?: { used: number; limit: number };
  messages?: {
    required?: ReactNode;
  };
  onChange?: (args: {
    added: FileAttachmentFile[];
    removed: FileAttachmentFile[];
    value: FileAttachmentFile[];
    oversized: FileAttachmentFile[];
    duplicated: FileAttachmentFile[];
  }) => void;
  value?: FileAttachmentFile[];
};
const FieldFiles = ({
  alert,
  detailsProps,
  disabled: disabledProp,
  errors,
  inputProps: inputPropsProp,
  memory,
  messages,
  name,
  onChange,
  required,
  value: valueProp
}: FieldFilesProps) => {
  const t = useAppI18nContext();
  const [value, setValue] = useContext(FormContext).useFormInput(
    name,
    valueProp,
    []
  ) as [
    FileAttachmentFile[],
    (act: SetStateAction<FileAttachmentFile[]>) => void
  ];
  const valueByName = useMemo(
    () =>
      value.reduce(
        (values: { [name: string]: FileAttachmentFile }, file) => ({
          ...values,
          [file.name]: file
        }),
        {}
      ),
    [value]
  );

  const { disabled: disabledForm, readOnly: readOnlyForm } = useContext(FmCtx);
  const { readOnly: readOnlyPanel, usePanelMapping } = usePanelContext();
  usePanelMapping({ fieldName: name });
  const disabled = useMemo(
    () => disabledProp ?? readOnlyPanel ?? (disabledForm || readOnlyForm),
    [disabledForm, disabledProp, readOnlyForm, readOnlyPanel]
  );

  // Pre-defined texts
  const inputProps = useMemo(() => {
    const memUsed = memory?.used || 0;
    const memDiff = memory ? memory.limit - memory.used : 0;
    const memRemaining = Math.max(memDiff, 0);
    const memExceeded = Math.abs(Math.min(memDiff, 0));
    return {
      label: t('field', { context: 'attachments' }),
      info: t('help', {
        context:
          memUsed === 0
            ? 'attachmentsSize'
            : `attachmentsSize${memDiff < 0 ? 'Exceeded' : 'Remaining'}`,
        used: formatFileSize(memUsed),
        remain: formatFileSize(memRemaining),
        exceed: formatFileSize(memExceeded)
      }),
      messages: {
        dropPromptMultiple: t('help', { context: 'attachmentsPrompt' }),
        browse: t('help', { context: 'attachmentsBrowse' })
      },
      ...inputPropsProp
    };
  }, [inputPropsProp, memory, t]);

  const handleAddFiles = useCallback(
    (files: FileAttachmentFile[]) => {
      const memoryConstrain = Math.max(memory?.limit || 0, 0);
      const [addedFilesWithinLimits, overSizedFiles, duplicatedFiles] =
        files.reduce(
          (
            seed: [
              FileAttachmentFile[],
              FileAttachmentFile[],
              FileAttachmentFile[]
            ],
            file
          ) => {
            const [incoming, oversized, duplicates] = seed;
            const isDuplicated = !!valueByName[file.name];
            const isOversized =
              memoryConstrain &&
              file instanceof File &&
              file.size >= memoryConstrain;
            isDuplicated && duplicates.push(file);
            isOversized && oversized.push(file);
            !(isDuplicated || isOversized) && incoming.push(file);
            return seed;
          },
          [[], [], []]
        );

      const nextValue = addedFilesWithinLimits.length
        ? [...value, ...addedFilesWithinLimits]
        : value;
      addedFilesWithinLimits.length && setValue(nextValue);
      onChange &&
        onChange({
          value: nextValue,
          added: addedFilesWithinLimits,
          removed: [],
          oversized: overSizedFiles,
          duplicated: duplicatedFiles
        });
    },
    [memory, onChange, setValue, value, valueByName]
  );
  const handleRemoveFiles = useCallback(
    (removedFile: FileAttachmentFile) => {
      const nextValue = value.filter(file => file.name !== removedFile.name);
      setValue(nextValue);
      onChange &&
        onChange({
          value: nextValue,
          added: [],
          removed: [removedFile],
          duplicated: [],
          oversized: []
        });
    },
    [onChange, setValue, value]
  );
  const handleUserControlValidation = useCallback(() => {
    if (!required || value.length > 0) return;
    return {
      message: messages?.required || (
        <FieldError
          message={t('error', {
            context: 'required',
            field: inputProps?.label
          })}
        />
      ),
      status: 'error'
    };
  }, [inputProps, messages, required, t, value.length]);
  const handleFileListValidation = useCallback(() => {
    const [count, totalSize] = value.reduce(
      ([errorCount, totalFileSize], file) => [
        errors && errors[file.name] ? errorCount + 1 : errorCount,
        totalFileSize + (file.size || 0)
      ],
      [0, 0]
    );
    const hasFileValidationError = count > 0;
    const isExceededTotalSize =
      memory && (memory.used > memory.limit || totalSize > memory.limit);
    if (hasFileValidationError || isExceededTotalSize) {
      // Just to leverage internal validation to block ref.submit(). No further display required.
      return {
        message: <Empty />,
        status: 'error'
      };
    }
  }, [errors, memory, value]);

  return (
    <Box margin={{ bottom: 'large' }}>
      {!disabled && (
        <UserControl
          {...inputProps}
          name={name}
          onChange={handleAddFiles}
          validate={handleUserControlValidation}
        />
      )}
      {alert && <Alert dismissable margin={{ bottom: 'small' }} {...alert} />}
      <FileList
        disabled={disabled}
        errors={errors}
        name={name}
        onRemove={handleRemoveFiles}
        validate={handleFileListValidation}
        value={value}
        {...detailsProps}
      />
    </Box>
  );
};

export default FieldFiles;
