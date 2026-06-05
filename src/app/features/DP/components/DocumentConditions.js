import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import NotificationBasic from '../../../components/Common/notification/NotificationBasic';

const DocumentConditions = ({ conditions }) => {
  const { t } = useTranslation();

  return conditions ? (
    <StyledNotificationBasic
      type="reference"
      header={
        <div className="title">{t('common.label.documentConditions')}</div>
      }
      hideClose
    >
      {conditions}
    </StyledNotificationBasic>
  ) : null;
};

const StyledNotificationBasic = styled(NotificationBasic)`
  margin-bottom: 16px;
  white-space: pre-wrap;
`;

export default DocumentConditions;
