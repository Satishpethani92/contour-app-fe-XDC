import Textbox from 'Components/Common/Textbox';
import ReviewFiles from 'Components/LcForm/ReviewFiles';
import UploadFiles from 'Components/LcForm/UploadFiles';
import { get, merge } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { formHeaderService } from 'Services';
import autobind from 'src/app/decorators/autobind';
import { $expose } from 'Tools';

class NoticeOfDiscrepancies extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      disabled: this.props.disabled,
      missingItems: [],
      value: merge({}, this.props.value)
    };

    $expose('noticeOfDiscrepancies', this);
  }

  changeFiles(files) {
    this.setState({
      value: {
        body: this.state.value.body,
        attachments: files
      }
    });
  }

  validate() {
    return !!get(this.state.value, 'body.length');
  }

  save() {
    if (this.validate()) {
      this.props.onChange(this.state.value, true);
    }
  }

  onTextChange(event) {
    const newObj = {
      body: event.target.value,
      attachments: this.state.value ? this.state.value.attachments : []
    };
    this.setState({ value: newObj });
  }

  render() {
    const { t } = this.props;
    formHeaderService.setTitle(
      t(
        'features.DP.components.noticeOfDiscrepancies.label.noticeOfDiscrepancies'
      )
    );

    return (
      <React.Fragment>
        <div className="lc-form-row">
          <div className="vt-col is-8">
            <div htmlFor="discrepancies" className="lc-form-label">
              {t(
                'features.DP.components.noticeOfDiscrepancies.label.discrepancies'
              )}
            </div>
            <Textbox
              data-testid="discrepancies"
              id="discrepancies"
              className="vt-input"
              onChange={this.onTextChange}
              value={this.state.value ? this.state.value.body : ''}
              disabled={this.props.disabled}
            ></Textbox>
          </div>
        </div>
        {((this.state.value && get(this.state, 'value.attachments.length')) ||
          !this.props.disabled) && (
          <div className="lc-form-row">
            <div data-testid="upload_discrepancies" className="vt-col is-8">
              {!this.props.disabled ? (
                <React.Fragment>
                  <div htmlFor="upload" className="lc-form-label">
                    {t(
                      'features.DP.components.noticeOfDiscrepancies.text.uploadDiscrepancies'
                    )}
                  </div>
                  <UploadFiles
                    attached={
                      (this.state.value && this.state.value.attachments) || []
                    }
                    files={this.changeFiles}
                  />
                </React.Fragment>
              ) : (
                <ReviewFiles
                  files={
                    (this.state.value && this.state.value.attachments) || []
                  }
                  expanded={false}
                />
              )}
            </div>
          </div>
        )}
        {this.props.disabled === false && (
          <div className="lc-form-footer">
            <div className="vt-col is-12">
              <button
                data-testid="saveAndNext"
                type="button"
                className="vt-btn is-primary"
                onClick={this.save}
              >
                {t('common.button.saveAndNext')}
              </button>
            </div>
          </div>
        )}
      </React.Fragment>
    );
  }
}

export default withTranslation()(autobind(NoticeOfDiscrepancies));
