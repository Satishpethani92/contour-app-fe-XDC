import React, { ReactNode } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Button, Alert } from '@contour/ui-templates/components';
import { MainRoutes } from 'src/appv2/routes';
import { ScaffoldContent } from './Scaffold';

export type SuccessContentProps = {
  alertMessage: ReactNode;
  text?: ReactNode;
  title: string;
  redirectToLoginLabel?: string;
};

export const SuccessContent = ({
  title,
  alertMessage,
  text,
  redirectToLoginLabel
}: SuccessContentProps) => {
  const history = useHistory();

  return (
    <ScaffoldContent title={title}>
      <Alert
        data-testid="message-banner"
        message={alertMessage}
        type="success"
      />
      {text}
      {redirectToLoginLabel && (
        <Box direction="row" justify="start">
          <Button
            data-testid="return-to-login"
            label={redirectToLoginLabel}
            primary
            onClick={() => {
              history.push(MainRoutes.LOGIN);
            }}
          />
        </Box>
      )}
    </ScaffoldContent>
  );
};

export default SuccessContent;
