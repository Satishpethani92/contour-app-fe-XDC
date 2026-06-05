import { get } from 'lodash';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { httpService } from 'Services';

import { usePromise } from '../../../../hooks/usePromise';

const BoleroErrorForm = props => {
  const { t } = useTranslation();
  const { latestHistory, stateId } = props;
  const [messageEnvelopId, setMessageEnvelopId] = useState('');
  const [{ isLoading, error, data }, run] = usePromise();

  const boleroEnvelopId = get(
    latestHistory,
    'boleroProps.requestEnvelopeId',
    ''
  );

  return (
    <>
      <div className="lc-form-footer">
        <div className="vt-col is-12">
          <a
            className="vt-btn is-primary"
            href={
              'mailto:support@cryptoblk.io?subject=' +
              encodeURIComponent(
                'Bolero status change request failed at requestEnvelopeId ' +
                  boleroEnvelopId
              )
            }
          >
            {t(
              'features.DP.components.Bolero.BoleroErrorForm.label.contactSystemAdmin'
            )}
          </a>
        </div>
      </div>
      <div className="lc-form-row">
        <div className="vt-col is-12 lc-form-manual-procedure">
          <div className="lc-form-label">
            {t(
              'features.DP.components.Bolero.BoleroErrorForm.text.enterNewMessageEnvelopID'
            )}
          </div>
          <div className="lc-form-manual-procedure-input">
            <input
              type="text"
              className="lc-form-input has-margin-right"
              name="messageEnvelopId"
              value={messageEnvelopId}
              onChange={e => setMessageEnvelopId(e.target.value)}
            />
            <button
              data-testid="retrieveEBL"
              className="vt-btn is-primary"
              onClick={() => run(fixBolero(stateId, messageEnvelopId))}
              disabled={isLoading}
            >
              {t(
                'features.DP.components.Bolero.BoleroErrorForm.button.retrieveEBL'
              )}
            </button>
          </div>
          <div className="lc-list-item-error">
            {error
              ? t(
                  'features.DP.components.Bolero.BoleroErrorForm.text.couldNotRetrieveEBL'
                )
              : data}
          </div>
        </div>
      </div>
    </>
  );
};

const fixBolero = (stateId, messageEnvelopId) => async () =>
  await httpService.externalFix(stateId, messageEnvelopId);

export default BoleroErrorForm;
