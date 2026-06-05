import { get } from 'lodash';
import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { presentationStateLastChangedParty } from 'src/appv2/utils/api/presentationState';

import NotificationBasic from '../../../components/Common/notification/NotificationBasic';
import { DP_STATUS } from '../../../constant/DP';
import { nameParser } from '../../../pipes/index';
import { format } from '../../../wrappers/datefns';

const DATE_TIME_FORMAT = 'yy/MM/dd, HH:mm z';
const formatDateTime = dateTime => format(dateTime, DATE_TIME_FORMAT);

const CancellationNotification = ({ cancelledAt, issuedLCRef, dps = [] }) => {
  const { t } = useTranslation();
  let cancelledDPList = [];
  if (dps) {
    cancelledDPList = Object.keys(dps)
      .map(key => get(dps[key], '__doc__.dp._data', {}))
      .filter(dp => dp.status === DP_STATUS.CANCELLED)
      .sort((a, b) => a.presentationDate - b.presentationDate);
  }

  let cancelledDPs =
    cancelledDPList?.length > 0 &&
    cancelledDPList
      .map(
        (dp, index) =>
          `${t('components.LcForm.LcApplication.label.dp')} ${index + 1}`
      )
      .join(', ');

  return (
    <NotificationBasic type="danger" className="no-print">
      <Content>
        {t('common.Hint.text.dcBlockedDescription', {
          issuedLCRef,
          cancelledTime: formatDateTime(cancelledAt)
        })}
      </Content>
      <Content>
        {cancelledDPs
          ? `${cancelledDPs} : ${t('common.Hint.text.blocked')}`
          : null}
      </Content>
      {cancelledDPList.length > 0 &&
        cancelledDPList.map((dp, index) => (
          <SubContent key={index}>
            {t('common.Hint.text.dpBlockedDescription', {
              dpIndex: index + 1,
              changedBy: nameParser.beautify(
                presentationStateLastChangedParty(dp)
              ),
              cancelledTime: formatDateTime(dp.facts.lastChangedTime)
            })}
          </SubContent>
        ))}
    </NotificationBasic>
  );
};

const Content = styled.div`
  line-height: 1.43;
`;

const SubContent = styled.div`
  font-size: 14px;
  line-height: 1.33;
  color: #4a4a4a;
`;

export default CancellationNotification;
