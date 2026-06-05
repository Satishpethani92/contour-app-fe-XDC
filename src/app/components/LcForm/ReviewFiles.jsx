import React from 'react';
import { Trans, withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { httpService } from 'Services';
import autobind from 'src/app/decorators/autobind';
import styled from 'styled-components';

import { MIME_TYPE } from '../../constant/common';
import { loadingService } from '../../services';
import FileUtils from '../../utils/FileUtils';
import FieldHintIcon, {
  FieldHintIconContainerForFileUpload
} from '../Common/FieldHintIcon';
import { FieldHintWrapper } from '../Common/FieldHintWrapper';

import FieldChangeHint from './FieldChangeHint';

class ReviewFiles extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      files: []
    };
  }

  componentDidMount() {
    this.massageFiles(this.props.files || []).then(files =>
      this.setState({ files })
    );
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    this.massageFiles(nextProps.files || []).then(files =>
      this.setState({ files })
    );
  }

  massageFiles(files) {
    return new Promise(resolve => {
      files = files.map(file => {
        let name = file.name;

        if (file.id) {
          let fileId = file.id;
          if (file.id instanceof Array) {
            fileId = file.id[0];
          }

          return {
            name,
            fileUrl: '/attachment/download/' + fileId
          };
        } else if (file._file) {
          return {
            name,
            fileObject: file._file
          };
        }
      });

      resolve(files);
    });
  }

  async download(file) {
    let data;
    if (file.fileUrl) {
      loadingService.show();
      try {
        data = await httpService.get(file.fileUrl, {
          withCredentials: true,
          responseType: 'blob'
        });
      } catch (e) {
        console.error(e);
      }
      loadingService.hide();
    } else if (file.fileObject) {
      data = file.fileObject;
    }

    if (data) {
      FileUtils.downloadFile({
        data,
        type: MIME_TYPE.pdf,
        filename: file.name
      });
    }
  }

  render() {
    const { files = [], previousFiles = [] } = this.props;
    const filesAdded = files.filter(
      it => !previousFiles.find(prev => prev.name === it.name)
    );
    const filesRemoved = previousFiles.filter(
      it => !files.find(cur => cur.name === it.name)
    );

    return (
      <div className="lc-file-container">
        <ul>
          {this.state.files.length > 0 &&
            this.state.files.map((file, index) => {
              return (
                <li key={index}>
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div className="lc-file-item lc-file-expand-item d-flex">
                          <div
                            className="lc-file-name"
                            onClick={this.download.bind(this, file)}
                          >
                            {file.name}
                          </div>
                          {this.props.highlightChanges &&
                            filesAdded.find(it => it.name === file.name) && (
                              <FieldHintIconContainerForFileUpload>
                                <FieldHintIcon
                                  type="warn"
                                  toggleFieldHint={toggleHint}
                                />
                              </FieldHintIconContainerForFileUpload>
                            )}
                          {this.props.canRemove && (
                            <span
                              className="is-flex"
                              onClick={this.props.clickDeleteFile.bind(
                                this,
                                file
                              )}
                            >
                              <SVG
                                src="/assets/svgs/close-round.svg"
                                className="icon ion-close-round lc-file-close"
                              />
                            </span>
                          )}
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
              );
            })}
          {this.props.highlightChanges &&
            Array.isArray(filesRemoved) &&
            filesRemoved.map(file => (
              <li key={`removed_file_${file.name}`}>
                <div className="lc-file-item d-flex">
                  <RemovedFile>
                    <Trans i18nKey="components.LcForm.text.removeFile">
                      Removed file <strong>{{ name: file.name }}</strong>
                    </Trans>
                  </RemovedFile>
                </div>
              </li>
            ))}
        </ul>
      </div>
    );
  }
}

const RemovedFile = styled.div`
  padding: 12px 0;
  font-style: italic;
  color: #999999;
  font-size: 14px;
`;

export default withTranslation()(autobind(ReviewFiles));
