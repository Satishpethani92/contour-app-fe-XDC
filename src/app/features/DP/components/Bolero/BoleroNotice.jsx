import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { hasBoleroError } from 'src/appv2/utils/api/vendor/bolero';
import { BoleroErrorMap } from 'src/types';

const BoleroNotice = props => {
  const { t } = useTranslation();
  const { history, myRID } = props;

  if (!history.length) {
    return null;
  }
  const latestHistory = history[0];

  if (hasBoleroError(latestHistory) === BoleroErrorMap.TIMEDOUT) {
    return (
      <div className="lc-form-row">
        <div className="vt-col is-6">
          <div className="lc-form-notice-error">
            <SVG
              src="/assets/svgs/information-circled.svg"
              className="icon ion-information-circled"
            />
            {t(
              'features.DP.components.Bolero.BoleroNotice.text.instructionFailed'
            )}
          </div>
        </div>
      </div>
    );
  } else if (hasBoleroError(latestHistory) === BoleroErrorMap.OTHER) {
    return (
      <div className="lc-form-row">
        <div className="vt-col is-6">
          <div className="lc-form-notice-error">
            <SVG
              src="/assets/svgs/information-circled.svg"
              className="icon ion-information-circled"
            />
            {latestHistory.boleroProps.rejectionReason}
          </div>
        </div>
      </div>
    );
  } else if (
    latestHistory.boleroProps.requestMessageStatus === 'Accepted' &&
    latestHistory.boleroProps.holderRID === myRID
  ) {
    return (
      <div className="lc-form-row">
        <div className="vt-col is-6">
          <div className="lc-form-notice-success">
            <SVG
              src="/assets/svgs/information-circled.svg"
              className="icon ion-information-circled"
            />
            {t(
              'features.DP.components.Bolero.BoleroNotice.text.receivedBLTitleTransfer'
            )}
          </div>
        </div>
      </div>
    );
  } else {
    return null;
  }
};

export default BoleroNotice;
