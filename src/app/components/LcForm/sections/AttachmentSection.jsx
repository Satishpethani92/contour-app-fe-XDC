import React from 'react';

import { MIME_TYPE } from '../../../constant/common';
import PDFUpload from '../PDFUpload';
import UploadFiles from '../UploadFiles';

const AttachmentSection = ({
  currentFiles = [],
  previousFiles = [],
  canUpload,
  canRemove,
  highlightChanges,
  onFileChange
}) => {
  return (
    <div className="lc-form-row">
      <div className="vt-col is-12">
        {canUpload ? (
          <UploadFiles
            className="is-mx-auto"
            attached={currentFiles}
            files={onFileChange}
            previousFiles={previousFiles}
            canRemove={canRemove}
            highlightChanges={highlightChanges}
            accept={MIME_TYPE.pdf}
          />
        ) : (
          <PDFUpload
            label="Attachment(s)"
            disabled={true}
            value={{ attachments: currentFiles }}
            previousFiles={previousFiles}
            highlightChanges={highlightChanges}
          />
        )}
      </div>
    </div>
  );
};

export default AttachmentSection;
