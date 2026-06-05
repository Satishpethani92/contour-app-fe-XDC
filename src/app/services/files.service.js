import i18n from '../i18n';

import { contourException } from './contourException';
import { httpService } from './http';

/**
 * The file uploading function, stop using setTimeout & setInterval
 * NOTE:
 *      If fileObject has "id" and "id" is a 64-char string, it means this file has been uploaded.
 *      Otherwise upload the file and reture the file hash.
 * @export
 * @param {string} type
 * @param {Array<file>} files
 * @return {
 *      type: type,
 *      files: Array<{ file: string, id: string }>
 *  }
 */
export function uploadFiles(type, files) {
  if (!files || files instanceof Array === false) {
    return Promise.resolve([]);
  }

  return Promise.all(
    files.map((fileObject, index) => {
      if (typeof fileObject === 'string' && /[A-F0-9]{64}/.test(fileObject)) {
        return Promise.resolve({
          id: fileObject,
          name: `${type}_${index}.pdf`
        });
      } else if (fileObject.id && /[A-F0-9]{64}/.test(fileObject.id)) {
        return Promise.resolve(fileObject);
      } else {
        return httpService
          .uploadFiles(fileObject.file)
          .then(response => {
            return Promise.resolve({
              name: fileObject.name,
              id: response,
              subtype: fileObject.subtype
            });
          })
          .catch(e => {
            let message = i18n.t(
              'services.files.services.uploadFiles.error.failToUpload'
            );
            if (e?.msgId !== 'error.unspecified' && e?.msgId !== null) {
              const exception = contourException.parse(e, e.status);
              message = exception.message;
            }
            return Promise.reject({ type, message });
          });
      }
    })
  ).then(fileResponses => {
    return Promise.resolve({
      type: type,
      files: fileResponses
    });
  });
}

export const uploadAttachments = async files => {
  if (!files.length) {
    return Promise.resolve([]);
  }
  return uploadFiles('attachments', files).then(data => data.files);
};

export const downloadFile = (fileId, fileName) => {
  const fileUrl = '/attachment/download/' + fileId;
  httpService
    .get(fileUrl, { withCredentials: true, responseType: 'blob' })
    .then(data => {
      let blob = new Blob([data], { type: data.type });

      if (window.navigator && window.navigator.msSaveOrOpenBlob) {
        window.navigator.msSaveOrOpenBlob(blob, fileName);
        return void 0;
      }

      const anchor = document.createElement('a');
      anchor.href = window.URL.createObjectURL(blob);
      anchor.target = '_blank';
      anchor.download = fileName;
      anchor.click();
    });
};
