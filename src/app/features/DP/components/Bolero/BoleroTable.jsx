import React from 'react';
import { useTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import { classNames } from 'Services';
import {
  draftStatusByAction,
  translatedDraftStatus
} from 'src/appv2/utils/api/draft';
import EmptyListPlaceholder from '../../../../components/Common/EmptyListPlaceholder';
import { DRAFT_STATUS } from '../../../../constant/Draft';
import BoleroUtils from './boleroUtils';

const BoleroTable = ({ list = [], history }) => {
  const { t } = useTranslation();
  const onRowClicked = (documentOriginRID, generalID, bolLinearId) => {
    const params = new URLSearchParams();
    params.append('documentOriginRID', documentOriginRID);
    params.append('generalID', generalID);
    if (bolLinearId) {
      params.append('bolLinearId', bolLinearId);
    }
    history.push(`/ui/bolero/detail?${params.toString()}`);
  };

  return list.length > 0 ? (
    <table className="contour-table">
      <thead>
        <tr>
          <td className="flag-column">&nbsp;</td>
          <td>{t('features.DP.components.Bolero.label.generalRID')}</td>
          <td>{t('features.DP.components.Bolero.label.holderRID')}</td>
          <td>{t('features.DP.components.Bolero.label.toOrderParty')}</td>
          <td>{t('features.DP.components.Bolero.label.boleroStatus')}</td>
        </tr>
      </thead>
      <tbody>
        {list.map(it => {
          let hasDraftAction;
          if (it.validatedBy) {
            hasDraftAction =
              draftStatusByAction(it.validatedBy) !== DRAFT_STATUS.VIEW;
          }
          const className = classNames({
            'double-height-row': true,
            'is-active': hasDraftAction
          });

          return (
            <tr
              key={`${it.detail.documentOriginRID}_${it.detail.generalID}`}
              className={className}
              onClick={() =>
                onRowClicked(
                  it.detail.documentOriginRID,
                  it.detail.generalID,
                  it.bolLinearId
                )
              }
            >
              <td className="flag-column">
                {hasDraftAction && <div className="flag" />}
              </td>
              <td>
                <div className="cell-main-text">{it.detail.generalID}</div>
                {it.appLinId && (
                  <div className="cell-sub-text">
                    {t('common.label.contourUUID', {
                      uuid: it.appLinId.split('-')[0]
                    })}
                  </div>
                )}
              </td>
              <td className="cell-main-text">{it.detail.holderRID}</td>
              <td className="cell-main-text">{it.detail.toOrderRID}</td>
              <td>
                <div className="cell-main-text">
                  {t(BoleroUtils.bblStatusToI18nKeyMap(it.detail.bblStatus))}
                </div>
                {it.validatedBy && (
                  <div className="cell-sub-text">
                    {t(translatedDraftStatus(it.validatedBy))}
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  ) : (
    <EmptyListPlaceholder />
  );
};

export default withRouter(BoleroTable);
