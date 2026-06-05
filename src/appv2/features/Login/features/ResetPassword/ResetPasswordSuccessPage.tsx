import React from 'react';
import { useTranslation } from 'react-i18next';
import TextWithLinks from 'src/appv2/components/TextWithLinks';
import { SuccessContent } from 'src/appv2/features/Login/components';
import { MainRoutes } from 'src/appv2/routes';

export default () => {
  const { t } = useTranslation();

  return (
    <SuccessContent
      alertMessage={t('features.Public.ResetPassword.successMessage')}
      title={t('features.Public.ForgetPassword.text.header')}
      text={
        <TextWithLinks
          data-testid="success-text"
          i18nKey="features.Public.text.redirectMessage"
          link1={MainRoutes.LOGIN}
          link2={MainRoutes.NODE_ADMIN_LOGIN}
        />
      }
    />
  );
};
