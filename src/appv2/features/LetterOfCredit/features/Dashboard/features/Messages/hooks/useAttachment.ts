/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppI18nContext } from 'src/appv2/i18n';
import { AttachmentLimit } from '../constants';
import { Attachment } from 'src/types';
import { arrayMergeAndUniqueBy } from 'src/appv2/utils/array';
import { uploadAttachment } from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux';
import { useAppDispatch } from 'src/store';

const maxCount = 20;

export type AttachmentUI = {
  id?: string;
  name: string;
  size?: number;
  file?: File;
  error?: string;
};

export type FileSizeError = {
  value: boolean;
  error?: string;
};

type UploadAttachmentsResponse = {
  data: Attachment[];
  error: boolean;
};

type UseAttachmentReturn = {
  attachments: AttachmentUI[];
  add: (files: File[]) => void;
  remove: (fileItem: AttachmentUI) => void;
  fileSizeError: FileSizeError;
  reset: (() => void)[];
  uploadAttachments: () => Promise<UploadAttachmentsResponse>;
  uploadingAttachment: boolean;
};

const useAttachment = (
  initialAttachments?: AttachmentUI[]
): UseAttachmentReturn => {
  const t = useAppI18nContext();
  const [attachments, setAttachments] = useState<AttachmentUI[]>([]);
  const [fileSizeError, setFileSizeError] = useState<FileSizeError>({
    value: false
  });
  const [dispatch, pending] = useAppDispatch();

  useEffect(() => {
    if (initialAttachments) {
      setAttachments(initialAttachments);
    }
  }, [initialAttachments]);

  useEffect(() => {
    if (fileSizeError) {
      setFileSizeError({
        value: false
      });
    }
  }, [attachments]);

  const add = useCallback((files: File[]) => {
    setAttachments(prevState => {
      if (prevState.length + files.length > maxCount) {
        setFileSizeError({
          value: true,
          error: t('alert:fileCountExceeded', {
            limit: maxCount
          })
        });
        return prevState;
      }

      const totalFileSize = files.reduce((acc, file) => acc + file.size, 0);
      if (
        prevState.reduce(
          (sum, value) =>
            sum + (value.file ? value.file.size : value.size ?? 0),
          totalFileSize
        ) > AttachmentLimit.binary
      ) {
        setFileSizeError({
          value: true,
          error: t('alert:fileSizeExceeded', {
            size: AttachmentLimit.text
          })
        });
        return prevState;
      }
      const uniqueFiles = arrayMergeAndUniqueBy(
        attachments,
        files.map(file => ({
          name: file.name,
          file
        })),
        'name'
      );

      return [...prevState, ...uniqueFiles];
    });
  }, []);

  const remove = useCallback((item: AttachmentUI) => {
    setAttachments(prevState =>
      prevState.filter(fileItem => fileItem.name !== item.name)
    );
  }, []);

  const uploadAttachments =
    useCallback((): Promise<UploadAttachmentsResponse> => {
      let uploadError = false;
      return Promise.all(
        attachments.map((fileObject: AttachmentUI, index: number) => {
          const formData = new FormData();
          fileObject.file && formData.append('file', fileObject.file);
          if (fileObject.id) {
            return {
              name: fileObject.name,
              id: fileObject.id
            };
          }
          return dispatch(uploadAttachment(formData))
            .then(response => {
              setAttachments(prevState => {
                const newAttachments = [...prevState];
                newAttachments[index].id = response;
                return newAttachments;
              });
              return {
                name: fileObject.name,
                id: response
              };
            })
            .catch(error => {
              uploadError = true;
              setAttachments(prevState => {
                const newAttachments = [...prevState];
                newAttachments[index].error = t('attachmentCardError', {
                  context: error.kind
                });
                return newAttachments;
              });
            });
        })
      ).then(
        fileResponses =>
          ({
            data: fileResponses,
            error: uploadError
          } as UploadAttachmentsResponse)
      );
    }, [attachments]);

  return {
    attachments,
    add,
    remove,
    fileSizeError,
    reset: useMemo(
      () => [
        () => setFileSizeError({ value: false }),
        () => setAttachments([])
      ],
      []
    ),
    uploadAttachments,
    uploadingAttachment: pending
  };
};

export default useAttachment;
