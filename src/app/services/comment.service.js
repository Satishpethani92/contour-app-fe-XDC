import React from 'react';
import {
  renderIntoContainer,
  unmountRoot
} from 'src/app/utils/react18RootManager';
import { $expose } from 'Tools';

import i18n from '../i18n';

class CommentService {
  constructor() {
    this.panel = null;
  }

  show(option = { value: null, onChange: () => {}, onClear: () => {} }) {
    this.panel = (
      <div className="overlap-shield">
        <div className="overlap is-large">
          <div className="lc-form-section">
            <div className="lc-form-section-head">
              {i18n.t('common.label.internalComments')}
            </div>
            <div className="lc-form-section-body">
              <div className="lc-form-row">
                <div className="vt-col is-12">
                  <label className="lc-form-label">
                    {i18n.t('common.text.visibleInternalComments')}
                  </label>
                  <textarea
                    defaultValue={option.value}
                    onChange={option.onChange}
                    placeholder={i18n.t(
                      'services.comment.service.placeholder.leaveAComment'
                    )}
                    className="vt-input max-10"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
          <div className="lc-form-row">
            <div className="vt-col is-12">
              <button
                className="vt-btn is-primary"
                onClick={() => {
                  option.onConfirm();
                  this.hide();
                }}
              >
                {i18n.t('common.button.attach')}
              </button>
              <button className="vt-btn" onClick={() => this.hide()}>
                {i18n.t('common.button.cancel')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );

    renderIntoContainer(this.panel, document.getElementById('overlap'));
  }

  hide() {
    unmountRoot(document.getElementById('overlap'));
  }
}

const commentService = new CommentService();
$expose('commentService', commentService);
export { commentService };
