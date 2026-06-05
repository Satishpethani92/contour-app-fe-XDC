import React from 'react';
import { useTranslation } from 'react-i18next';
import { SuccessContent } from 'src/appv2/features/Login/components';
import TextWithLinks from 'src/appv2/components/TextWithLinks';
import { MainRoutes } from 'src/appv2/routes';

export type ForgetPasswordSuccessPageProps = {
  onReturn?: () => void;
};

const ForgetPasswordSuccessPage = ({
  onReturn
}: ForgetPasswordSuccessPageProps) => {
  const { t } = useTranslation();
  return (
    <SuccessContent
      alertMessage={
        <TextWithLinks
          data-testid="success-text"
          i18nKey="features.Public.ForgetPassword.successMessage"
          link1={MainRoutes.FORGOT_PASSWORD}
          onClick={onReturn}
        />
      }
      title={t('features.Public.ForgetPassword.text.header')}
    />
  );
};

export default ForgetPasswordSuccessPage;
