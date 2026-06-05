import React from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'Wrappers/datefns';

import {
  BOLERO_FORM_STATUS,
  BOLERO_TRANSFER_TYPE
} from '../../../../constant/Bolero';
import { BOLPipe } from '../../../../pipes';

import BoleroUtils from './boleroUtils';

const BoleroHistory = props => {
  const { t } = useTranslation();
  const {
    history = [], // in list of boleroProps
    currentBoleroFormData // in boleroFormData, mapped from boleroProps or boleroDetail
  } = props;

  let entries = [];

  if (history.length > 0) {
    const acceptedHistory = history.filter(
      item => item.boleroProps.requestMessageStatus === 'Accepted'
    );
    const acceptedHistoryLength = acceptedHistory.length;
    entries = acceptedHistory
      .map((item, index) => {
        const list = [];
        const previousItem =
          index + 1 < acceptedHistoryLength ? acceptedHistory[index + 1] : null;
        const formattedDate = format(item.recordedDate, 'dd/MM/yyyy, HH:mm');
        const createRecord = action => ({
          holderRID:
            item.boleroProps.requestSenderRID || item.boleroProps.holder.rID,
          status: t(
            BoleroUtils.bblStatusToI18nKeyMap(
              BOLPipe.getBblStatusFromBoleroProps(
                item.boleroProps.switchedToPaper,
                item.boleroProps.surrendered
              )
            )
          ),
          action,
          formattedDate
        });

        // end cases
        if (item.boleroProps.surrendered) {
          list.push(
            createRecord(
              t(
                BoleroUtils.bblStatusToI18nKeyMap(
                  BOLERO_FORM_STATUS.BOL_SURRENDERED
                )
              )
            )
          );
        } else if (item.boleroProps.switchedToPaper) {
          list.push(
            createRecord(
              t(
                BoleroUtils.bblStatusToI18nKeyMap(
                  BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER
                )
              )
            )
          );
        }

        // holder change
        if (
          previousItem &&
          item.boleroProps.holder.rID.toLowerCase() !==
            previousItem.boleroProps.holder.rID.toLowerCase()
        ) {
          list.push(
            createRecord(
              t(
                'features.DP.components.Bolero.BoleroHistory.label.namedHolder',
                { holder: item.boleroProps.holder.rID.toLowerCase() }
              )
            )
          );
        }

        // endorsee change
        if (
          previousItem &&
          (previousItem.boleroProps.endorsee.type !==
            item.boleroProps.endorsee.type ||
            previousItem.boleroProps.endorsee.rID !==
              item.boleroProps.endorsee.rID)
        ) {
          switch (item.boleroProps.endorsee.type) {
            case 'BlankEndorse':
              list.push(
                createRecord(
                  t(
                    BoleroUtils.transferTypeToI18nKeyMap(
                      BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT
                    )
                  )
                )
              );
              break;
            case 'ToOrder':
              list.push(
                createRecord(
                  t(
                    BoleroUtils.transferTypeToI18nKeyMap(
                      BOLERO_TRANSFER_TYPE.TO_ORDER
                    ),
                    {
                      toOrderParty: item.boleroProps.endorsee.rID.toLowerCase()
                    }
                  )
                )
              );
              break;
            case 'Consignee':
              list.push(
                createRecord(
                  t(
                    BoleroUtils.transferTypeToI18nKeyMap(
                      BOLERO_TRANSFER_TYPE.CONSIGNEE
                    )
                  )
                )
              );
              break;
          }
        }

        return list;
      })
      .reduce((acc, cur) => acc.concat(cur), []);
  } else if (
    currentBoleroFormData &&
    currentBoleroFormData.detail &&
    currentBoleroFormData.detail.bolero &&
    currentBoleroFormData.detail.bolero.lastKnownBblStatus === 'Ended'
  ) {
    // for bolero which has been surrendered or switched to paper before presentation
    // there will be no history record from BOL
    // so a dummy record is generated

    entries = [
      {
        holderRID: currentBoleroFormData.detail.holderRID,
        status: BOLPipe.getBblStatusFromBoleroDetail(
          currentBoleroFormData.detail.bolero.lastKnownBblStatus,
          currentBoleroFormData.detail.bolero.lastKnownBblSubstatus
        ),
        action: t(currentBoleroFormData.detail.bblStatus),
        formattedDate: 'N/A'
      }
    ];
  }

  return (
    <>
      <div className="lc-form-section-head">{t('common.label.auditLog')}</div>
      <div className="lc-form-section-body">
        <table className="contour-table is-bordered">
          <thead>
            <tr>
              <td>
                {t('features.DP.components.Bolero.BoleroHistory.label.holder')}
              </td>
              <td>
                {t(
                  'features.DP.components.Bolero.BoleroHistory.label.boleroStatus'
                )}
              </td>
              <td>{t('common.label.action')}</td>
              <td>
                {t('common.auditLog.label.logDate', {
                  timezone: format(new Date(), 'z')
                })}
              </td>
            </tr>
          </thead>
          <tbody>
            {entries.map((it, index) => (
              <tr key={index}>
                <td>{it.holderRID.toLowerCase()}</td>
                <td>{it.status}</td>
                <td>{it.action}</td>
                <td>{it.formattedDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default BoleroHistory;
