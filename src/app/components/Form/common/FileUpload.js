import { compose } from '@reduxjs/toolkit';
import React, { Component } from 'react';
import Dropzone from 'react-dropzone';
import { Trans, withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { connect } from 'react-redux';
import autobind from 'src/app/decorators/autobind';
import styled from 'styled-components';

import { MAX_FILE_UPLOAD_SIZE } from '../../../constant/common';
import FileUtils from '../../../utils/FileUtils';
import ProgressBar from '../../Common/ProgressBar';
import { downloadAttachment, uploadAttachment } from '../redux/formSlice';

class FileUpload extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tooLargeFiles: [],
      duplicatedFiles: [],
      failedFiles: [],
      progressPercent: 0,
      isUploading: false
    };
  }

  async dropFiles(droppedFiles, rejectedFiles) {
    const { value = [], uploadFile } = this.props;

    this.setState({
      isUploading: true,
      progressPercent: 0
    });

    const uploadedFileSet = new Set(value.map(file => file.name));
    const duplicatedFiles = droppedFiles
      .filter(file => uploadedFileSet.has(file.name))
      .map(file => file.name);
    const filesToBeUpload = droppedFiles.filter(
      file => !uploadedFileSet.has(file.name)
    );

    const promiseList = filesToBeUpload.map(file =>
      uploadFile(file)
        .then(({ hash }) => ({
          hash,
          name: file.name,
          size: file.size
        }))
        .catch(() => ({
          error: true,
          name: file.name
        }))
    );

    let result = [];
    for (let i = 0; i < promiseList.length; i++) {
      result.push(await promiseList[i]);
      this.setState({
        progressPercent: ((i + 1) / promiseList.length) * 100
      });
    }

    const uploadedFiles = result.filter(result => !result.error);
    const failedFiles = result
      .filter(result => result.error)
      .map(result => result.name);

    const tooLargeFiles = rejectedFiles
      .filter(file => file.size > MAX_FILE_UPLOAD_SIZE)
      .map(result => result.name);

    this.setState(
      {
        isUploading: false,
        duplicatedFiles: duplicatedFiles,
        failedFiles,
        tooLargeFiles
      },
      () => this.props.onChange([...value, ...uploadedFiles])
    );
  }

  handleFileClicked(file) {
    this.props.downloadFile(file);
  }

  clickDeleteFile(index) {
    let nextValue = this.props.value.slice();
    nextValue.splice(index, 1);
    this.props.onChange(nextValue);
  }

  render() {
    const { className = '', value = [], disabled, t } = this.props;
    const {
      duplicatedFiles,
      failedFiles,
      tooLargeFiles,
      isUploading,
      progressPercent
    } = this.state;

    return (
      <div className={`lc-file-container ${className}`}>
        {!disabled && (
          <Dropzone onDrop={this.dropFiles} maxSize={MAX_FILE_UPLOAD_SIZE}>
            <div className="lc-upload">
              <SVG src="/assets/svgs/upload.svg" className="icon ion-upload" />
              <div className="lc-upload-text">
                <Trans i18nKey="common.text.uploadDescription">
                  Drag files here or
                  <br />
                  Browse to add more documents
                </Trans>
              </div>
            </div>
          </Dropzone>
        )}
        <div>
          {isUploading && (
            <StyledProgressBar height={10} percentage={progressPercent} />
          )}
          <ul>
            {value.map((file, index) => (
              <li key={file.name}>
                <StyledFile
                  data-testid="uploaded-files"
                  className="lc-file-item"
                >
                  {file.date ? ( // if server has record
                    <div
                      className="lc-file-name uploaded-file"
                      onClick={this.handleFileClicked.bind(this, file)}
                    >
                      {file.name}
                    </div>
                  ) : (
                    <div className="lc-file-name">
                      {file.name}
                      {file.size
                        ? ` (${FileUtils.getFileSize(file.size)})`
                        : ''}
                    </div>
                  )}
                  {!disabled && !file.date && (
                    <span
                      data-testid="delete-file-button"
                      className="is-flex"
                      onClick={this.clickDeleteFile.bind(this, index)}
                    >
                      <SVG
                        src="/assets/svgs/close-round.svg"
                        className="icon ion-close-round lc-file-close"
                      />
                    </span>
                  )}
                </StyledFile>
              </li>
            ))}
          </ul>
          {tooLargeFiles.length > 0 && (
            <div className="lc-file-duplicate">
              {t('components.Form.common.FileUpload.text.exceedMaxFileSize')}
            </div>
          )}
          {duplicatedFiles.map(filename => (
            <div className="lc-file-duplicate" key={filename}>
              {t('components.Form.common.FileUpload.text.fileAlreadyExist', {
                filename
              })}
            </div>
          ))}
          {failedFiles.map(filename => (
            <div className="lc-file-duplicate" key={filename}>
              <span className="cm-error-text">{filename}</span>:{' '}
              {t('components.Form.common.FileUpload.text.fileNotSupport')}
            </div>
          ))}
        </div>
      </div>
    );
  }
}

const StyledProgressBar = styled(ProgressBar)`
  margin-top: 5px;

  div {
    height: 10px;
  }
  .current {
    top: -10px;
  }
`;

const StyledFile = styled.div`
  cursor: pointer;
`;

const mapDispatchToProps = {
  uploadFile: uploadAttachment,
  downloadFile: downloadAttachment
};

export default compose(
  connect(null, mapDispatchToProps),
  withTranslation(),
  autobind
)(FileUpload);
