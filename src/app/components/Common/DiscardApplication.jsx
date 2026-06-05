import { get } from 'lodash';
import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';

export const DiscardApplication = props => {
  const { t } = useTranslation();
  const callback = get(props, 'callback', () => {});

  return (
    <div className="overlap-shield">
      <div className="overlap is-large">
        <div className="has-padding">
          <div className="has-padding-vertical">
            <div className="overlap-icon is-warning has-gap">
              <SVG src="/assets/svgs/alert.svg" className="icon"></SVG>
            </div>
            <span className="is-text-xxl has-gap">
              {t(
                'components.Common.DiscardApplication.label.discardApplication'
              )}
            </span>
          </div>
          <div className="has-padding-top">
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <p>
                  {t(
                    'components.Common.DiscardApplication.text.permanentlyDiscardDC'
                  )}
                </p>
                <p>
                  {t(
                    'components.Common.DiscardApplication.text.archiveApplication'
                  )}
                </p>
              </div>
            </div>
            <br />
            <br />
            <div className="lc-form-row">
              <div className="vt-col is-12 text-right">
                <button
                  className="vt-btn is-link"
                  onClick={callback.bind(this, false)}
                >
                  {t('common.button.cancel')}
                </button>
                <button
                  className="vt-btn is-danger"
                  onClick={callback.bind(this, true)}
                >
                  {t('components.Common.DiscardApplication.button.discard')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
