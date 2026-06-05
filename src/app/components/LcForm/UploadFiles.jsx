import React from 'react';
import Dropzone from 'react-dropzone';
import { Trans, withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import autobind from 'src/app/decorators/autobind';

import FieldHintIcon, {
  FieldHintIconContainerForFileUpload
} from '../Common/FieldHintIcon';
import { FieldHintWrapper } from '../Common/FieldHintWrapper';

import FieldChangeHint from './FieldChangeHint';
import ReviewFiles from './ReviewFiles';

class UploadFiles extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      duplicateFiles: [],
      hasSizeLimitExceeded: false
    };
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      prevProps.attachments !== this.props.attached &&
      prevState.duplicateFiles === this.state.duplicateFiles
    ) {
      // reset duplicateFiles only if attachments changes
      this.setState({ duplicateFiles: [], hasSizeLimitExceeded: false });
    }
  }

  clickDeleteFile(file) {
    if (this.props.attached.length > 0) {
      this.props.files(
        this.props.attached.filter(it => {
          if (it.name) {
            return it.name !== file.name;
          } else {
            return it !== file.fileId;
          }
        })
      );
    }
  }

  dropFiles(fileList) {
    this.setState({ hasSizeLimitExceeded: false });

    let nextFiles = [...(this.props.attached || [])];
    let duplicateFiles = [];
    let maxFileSize = 7000000; // Bytes
    let totalFilesSize = 0;
    let filenameSet = new Set(
      nextFiles.map(file => {
        totalFilesSize += file?._file?.size;
        return file.name;
      })
    );

    fileList.forEach(file => {
      totalFilesSize += file.size;
      if (totalFilesSize > maxFileSize) {
        this.setState({ hasSizeLimitExceeded: true });
      } else if (filenameSet.has(file.name)) {
        duplicateFiles.push(file.name);
      } else {
        let formData = new FormData();
        formData.append('file', file);
        nextFiles.push({ name: file.name, file: formData, _file: file });
      }
    });

    this.setState({ duplicateFiles });
    this.props.files(nextFiles);
  }

  isUploadedFile(file) {
    return (
      /[A-F0-9]{64}/.test(file) || (file.id && /[A-F0-9]{64}/.test(file.id))
    );
  }

  render() {
    const {
      attached = [],
      previousFiles = [],
      hasError,
      t,
      accept
    } = this.props;
    const uploadedFiles = attached.filter(this.isUploadedFile);
    const pendingUploadFiles = attached.filter(
      file => !this.isUploadedFile(file)
    );

    return (
      <div className={'lc-file-container ' + this.props.className}>
        <Dropzone
          data-testid="uploadFiles"
          onDrop={this.dropFiles}
          accept={accept}
        >
          <div className={`lc-upload ${hasError && 'is-error'}`}>
            <SVG
              src="/assets/svgs/upload.svg"
              className="icon ion-upload"
            ></SVG>
            <div className="lc-upload-text">
              <Trans i18nKey="common.text.uploadDescription">
                Drag files here or
                <br />
                Browse to add more documents
              </Trans>
            </div>
          </div>
        </Dropzone>
        <div>
          <ul>
            {(uploadedFiles.length > 0 || previousFiles.length > 0) && (
              <ReviewFiles
                clickDeleteFile={this.clickDeleteFile}
                canRemove={this.props.canRemove}
                files={uploadedFiles}
                previousFiles={previousFiles}
                expanded={false}
                highlightChanges={this.props.highlightChanges}
              />
            )}
            {pendingUploadFiles.map((file, index) => (
              <li key={index}>
                <FieldHintWrapper>
                  {(isHintOpen, toggleHint) => (
                    <>
                      <div className="lc-file-item">
                        <div className="lc-file-name">{file.name}</div>
                        {this.props.highlightChanges && (
                          <FieldHintIconContainerForFileUpload>
                            <FieldHintIcon
                              type="warn"
                              toggleFieldHint={toggleHint}
                            />
                          </FieldHintIconContainerForFileUpload>
                        )}
                        <span
                          className="is-flex"
                          onClick={this.clickDeleteFile.bind(this, file)}
                        >
                          <SVG
                            src="/assets/svgs/close-round.svg"
                            className="icon ion-close-round lc-file-close"
                          />
                        </span>
                      </div>
                      {isHintOpen && (
                        <FieldChangeHint
                          fieldName={'attachments'}
                          toggleFieldHint={toggleHint}
                          diffObjList={[
                            {
                              add: file.name
                            }
                          ]}
                        />
                      )}
                    </>
                  )}
                </FieldHintWrapper>
              </li>
            ))}
          </ul>
          {this.state.duplicateFiles &&
            this.state.duplicateFiles.map((filename, index) => (
              <div className="lc-file-duplicate" key={index}>
                <span className="cm-error-text">{filename}</span>
                {t('components.LcForm.UploadFiles.label.uploadDuplicate')}
              </div>
            ))}{' '}
          {this.state.hasSizeLimitExceeded && (
            <div className="lc-file-duplicate cm-error-text">
              {t('components.LcForm.UploadFiles.label.sizeLimitExceeded')}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default withTranslation()(autobind(UploadFiles));
