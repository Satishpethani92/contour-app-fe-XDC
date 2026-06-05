import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  FlagTd,
  StyledTd,
  StyledTr
} from '../../../../components/Common/Table';
import LcStatusUtils from '../../../../../appv2/utils/LcStatusUtils';
import { getI18nKeyFromIssuanceResponse } from '../../utils';
import { getLocAppWithOriginalLcResponse } from 'src/appv2/utils/api/utils';

const OriginalDCEntry = ({ locApp, originalLoc, onViewOriginalDCDetail }) => {
  const { t } = useTranslation();
  const locAppWithOriginalLcResponse = getLocAppWithOriginalLcResponse(
    locApp,
    originalLoc
  );
  const actionI18nKey = getI18nKeyFromIssuanceResponse(
    LcStatusUtils.getResponseByUser(locAppWithOriginalLcResponse, originalLoc)
  );

  return (
    <>
      <StyledTr onClick={onViewOriginalDCDetail}>
        <FlagTd />
        <StyledTd>{t('common.label.originalDC')}</StyledTd>
        <StyledTd />
        <StyledTd>{actionI18nKey ? t(actionI18nKey) : '-'}</StyledTd>
        <StyledTd />
      </StyledTr>
    </>
  );
};

export default OriginalDCEntry;
