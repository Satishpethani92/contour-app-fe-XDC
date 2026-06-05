import { AlertProps } from '@contour/ui-templates/components';
import { useCallback, useMemo, useState } from 'react';
import {
  FieldFilesProps,
  FileAttachmentFile
} from 'src/appv2/components/Form/FieldFiles';
import { scanFile } from 'src/appv2/services';
import { fileFormData } from 'src/appv2/utils/file';
import { FileScanResult, Nullable } from 'src/types';
import { AttachmentLimit } from '../../../constants';
import { useAppI18nContext } from '../i18n';
import useFormValue from './useFormValue';

type UseFormUpload = {
  alerts: Nullable<AlertProps>;
  filesDefaultConfig: Pick<FieldFilesProps, 'inputProps' | 'memory'>;
  defaultOnChangeCallback: FieldFilesProps['onChange'];
  errors: {
    [fileName: string]: string;
  };
};

// Todo: Refactor if possible and use below in Presentations document upload
export default (name: string): UseFormUpload => {
  const [fileAlert, setFileAlert] = useState<Nullable<AlertProps>>();
  const [errors, setErrors] = useState<{
    [fileName: string]: string;
  }>({});
  const t = useAppI18nContext();
  const { formValue } = useFormValue();

  const attachments = useMemo(() => {
    const uploadedFiles = (formValue[name] as FileAttachmentFile[]) || [];
    return uploadedFiles.reduce((acc, file) => acc + file.size, 0);
  }, [formValue, name]);

  const alerts = useMemo(() => {
    const hasExceededDPAttachmentLimit = attachments > AttachmentLimit.decimal;
    const exceededDPAttachmentLimitAlert: Nullable<AlertProps> =
      hasExceededDPAttachmentLimit
        ? {
            type: 'warning',
            message: t('alert', {
              context: 'attachmentsExceedLimit',
              limit: AttachmentLimit.text
            })
          }
        : null;
    return fileAlert || exceededDPAttachmentLimitAlert;
  }, [attachments, fileAlert, t]);

  const filesDefaultConfig = useMemo(() => {
    return {
      inputProps: {
        accept: '.pdf',
        label: t('field', { context: name })
      },
      memory: {
        used: attachments,
        limit: AttachmentLimit.decimal
      }
    };
  }, [attachments, name, t]);

  const defaultOnChangeCallback = useCallback(
    async (args: any) => {
      const { added, removed, duplicated, oversized } = args as {
        added: FileAttachmentFile[];
        removed: FileAttachmentFile[];
        duplicated: FileAttachmentFile[];
        oversized: FileAttachmentFile[];
      };
      return Promise.all(
        added.map(file => {
          if (file instanceof File)
            return scanFile(fileFormData(file))
              .then(result => {
                const scannedFileStatus =
                  FileScanResult[result] || FileScanResult.UNKNOWN;
                if (scannedFileStatus !== FileScanResult.SAFE)
                  return [file, t('error', { context: scannedFileStatus })] as [
                    File,
                    string
                  ];
                return null;
              })
              .catch(() => {
                return [
                  file,
                  t('error', { context: FileScanResult.UNKNOWN })
                ] as [File, string];
              });
          return null;
        })
      ).then(results => {
        const alts: AlertProps[] = [];
        duplicated.length &&
          alts.push({
            type: 'warning',
            message: t('alert', { context: 'attachmentsDuplicated' })
          });
        oversized.length &&
          alts.push({
            type: 'warning',
            message: t('alert', {
              context: 'attachmentsExceedLimit',
              limit: AttachmentLimit.text
            })
          });
        const priorityAlert = alts.pop();
        setFileAlert(() => priorityAlert);
        setErrors(currentErrors => {
          const nextErrors = results.reduce((errs, result) => {
            if (!result) return errs;
            const [file, error] = result;
            return { ...errs, [file.name]: error };
          }, currentErrors);
          removed.forEach(file => {
            delete nextErrors[file.name];
          });
          return nextErrors;
        });
      });
    },
    [t]
  );
  return {
    filesDefaultConfig: filesDefaultConfig,
    alerts,
    errors,
    defaultOnChangeCallback
  };
};
