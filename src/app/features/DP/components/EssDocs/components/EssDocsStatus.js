import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import EssDocsUtils from '../EssDocsUtils';

const EssDocsStatus = props => {
  const { t } = useTranslation();
  return props.value ? (
    <Text>{t(EssDocsUtils.EssDocsStatusToI18nKeyMap(props.value))}</Text>
  ) : (
    <LoadingText>-</LoadingText>
  );
};

const Text = styled.div`
  font-size: 14px;
  font-weight: bold;
  line-height: 1.43;
`;

const LoadingText = styled.div`
  font-size: 14px;
  font-style: italic;
  color: #999999;
  line-height: 1.43;
`;

export default EssDocsStatus;
