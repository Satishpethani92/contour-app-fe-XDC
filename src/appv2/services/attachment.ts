import { makeUrlBuilder } from 'src/appv2/utils/url';
import {
  Nullable,
  BackendApiException,
  Attachment,
  AttachmentMetadata,
  FileScanResultType
} from 'src/types';
import http from './http';

const locAttachmentsURL = makeUrlBuilder`/attachment/${'type'}`;
const locDownloadAttachmentURL = makeUrlBuilder`${locAttachmentsURL({
  type: 'download'
})}/${'id'}`;

export const downloadLocAttachment = (attachment: Attachment) =>
  http.get<Blob>(locDownloadAttachmentURL(attachment), {
    responseType: 'blob'
  });

export const uploadFiles = (file: FormData) =>
  http.put<string>(locAttachmentsURL({ type: 'upload' }), {
    data: file
  });

export const scanFile = (file: FormData) =>
  http.put<FileScanResultType>(locAttachmentsURL({ type: 'scan' }), {
    data: file
  });

export const getFileMetadata = (params: { hashes: string }) => {
  return http.get<{
    [key: string]: AttachmentMetadata;
  }>(locAttachmentsURL({ type: 'metadata' }), {
    params
  });
};

/** @todo requested api from backend for file validation */
export const validateFile = (file: FormData) =>
  http
    .put<Nullable<BackendApiException>>(locAttachmentsURL({ type: 'upload' }), {
      data: file
    })
    .then(() => undefined)
    .catch(error => Promise.resolve(error as BackendApiException));
