import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { appCustomizationSelector } from 'src/appv2/modules/app';
import styled from 'styled-components';

import { usePromise } from '../../../../hooks/usePromise';
import { httpService } from '../../../../services';
import CompanyGeneralInfo from '../../components/CompanyGeneralInfo';
import { Title } from '../../components/Elements';

const MyCompanyProfile = () => {
  const { t } = useTranslation();
  const { logo } = useSelector(appCustomizationSelector);
  const [{ data }] = usePromise(fetchBN);

  return data ? (
    <div>
      <CompanyNameBanner>
        <img src={logo} alt="Contour" />
      </CompanyNameBanner>
      <Detail>
        <Title>
          {t('features.Settings.AccountSettings.label.companyProfile')}
        </Title>
        <CompanyGeneralInfo identity={data} />
      </Detail>
    </div>
  ) : null;
};

const fetchBN = async () => {
  return await httpService.getRole();
};

const CompanyNameBanner = styled.div`
  height: 200px;
  background-color: ${props => props.theme.primary_color};
  position: relative;

  img {
    position: absolute;
    bottom: 40px;
    left: 32px;
    max-height: 60px;
    background-color: #ffffff;
    padding: 12px;
  }
`;

const Detail = styled.div`
  padding: 40px 32px;

  > div > div > div {
    margin: 0;
    line-height: 20px;
  }
`;

export default MyCompanyProfile;
