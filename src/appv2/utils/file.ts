import { downloadLocAttachment } from 'src/appv2/services';
import { Attachment, AttachmentWithSubType, Values } from 'src/types';

export const BlockSize = 1024;

export const MimeType = {
  Text: 'text/plain',
  Xml: 'text/xml',
  Html: 'text/html',
  Zip: 'application/zip',
  Pdf: 'application/pdf',
  Doc: 'application/msword'
} as const;

export type MimeTypeType = Values<typeof MimeType>;

export const fileDownload = (
  data: BlobPart,
  filename?: string,
  options?: { type: MimeTypeType }
) => {
  const type =
    typeof data !== 'string' && 'type' in data ? data.type : options?.type;

  const blob = new Blob([data], { type });

  const url = window.URL.createObjectURL(blob);

  if (filename) {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.download = filename;
    anchor.click();
  } else {
    window.open(url, '_blank');
  }

  window.URL.revokeObjectURL(url);
};

export const formatFileSize = (bytes: number, decimalPoints = 2) => {
  if (bytes === 0) return '0 Bytes';

  const decimals = decimalPoints < 0 ? 0 : decimalPoints;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const exponent = Math.floor(Math.log(bytes) / Math.log(BlockSize));

  return `${parseFloat(
    (bytes / Math.pow(BlockSize, exponent)).toFixed(decimals)
  )} ${sizes[exponent]}`;
};

// Technically AttachmentWithSubType inherits Attachment and we only using id so doesn't really matter, just including for completeness sake
export const fileOpen = (
  file: File | Attachment | AttachmentWithSubType,
  type: MimeTypeType
) => {
  if (file instanceof File) fileDownload(file, file.name, { type });
  else
    downloadLocAttachment(file).then(data => {
      fileDownload(data, file.name, { type: MimeType.Pdf });
    });
};

export const fileFormData = (file: File) => {
  const data = new FormData();
  data.append('file', file);
  return data;
};
