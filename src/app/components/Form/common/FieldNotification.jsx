import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';

const FieldNotification = props => {
  const { t } = useTranslation();
  const { value, previousValue, fieldLabel } = props;

  return (
    <div className="lc-form-label-alert">
      <SVG
        src="/assets/svgs/alert.svg"
        className="icon ion-android-alert"
        data-tip="This field is mandatory"
      />
      <div className="lc-form-label-alert-content">
        <div className="lc-form-amendment">
          <div className="lc-form-amendment-label">{fieldLabel}</div>
          <div className="lc-form-amendment-content">
            {!previousValue && value && (
              <span>
                {t('components.Form.common.FieldNotification.text.addFile', {
                  value
                })}
              </span>
            )}
            {previousValue && !value && (
              <span>
                {t('components.Form.common.FieldNotification.text.removeFile', {
                  value: previousValue
                })}
              </span>
            )}
            {previousValue && value && value !== previousValue && (
              <React.Fragment>
                <span>
                  {t(
                    'components.Form.common.FieldNotification.text.changedFrom'
                  )}{' '}
                </span>
                <strong>{previousValue}</strong>
                <span>
                  {' '}
                  {t('components.Form.common.FieldNotification.text.to')}{' '}
                </span>
                <strong>{value}</strong>
              </React.Fragment>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldNotification;
