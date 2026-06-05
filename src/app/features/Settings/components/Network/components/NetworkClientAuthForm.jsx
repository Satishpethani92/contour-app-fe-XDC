import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import {
  Checkbox,
  CheckboxLabel
} from '../../../../../components/Common/Modal/Elements';
import { Col } from '../../../../../layouts';
import { FieldTitle, Row, Title } from '../../Elements';
import { NETWORK_AUTH_PRODUCT } from '../constants';
import NetworkUtils from '../NetworkUtils';

const NetworkClientAuthForm = ({
  authorisationStatus,
  authProducts,
  updateAuthProducts
}) => {
  const { t } = useTranslation();

  const handleChange = event => {
    const target = event.target;
    updateAuthProducts(target.name, !authProducts[target.name]);
  };

  return (
    <>
      <Title>
        {t(
          'features.Settings.components.Network.components.NetworkClientAuth.header.authoriseClient'
        )}
      </Title>
      <form>
        <Row>
          <StyledCol col={4}>
            <FieldTitle>
              {t(
                'features.Settings.components.Network.components.NetworkClientAuth.label.allowAuthorisationFor'
              )}
            </FieldTitle>
          </StyledCol>
          <StyledCol>
            <Checkbox
              type="checkbox"
              id="dc"
              name={NETWORK_AUTH_PRODUCT.DC}
              onChange={handleChange}
              checked={authProducts[NETWORK_AUTH_PRODUCT.DC]}
              disabled={
                NetworkUtils.isPendingStatus(authorisationStatus) ||
                NetworkUtils.isRejectedStatus(authorisationStatus)
              }
            />
            <label htmlFor="dc">
              <CheckboxLabel>{t('common.label.dc')}</CheckboxLabel>
            </label>
          </StyledCol>
        </Row>
      </form>
    </>
  );
};

const StyledCol = styled(Col)`
  display: flex;
`;

export default NetworkClientAuthForm;
