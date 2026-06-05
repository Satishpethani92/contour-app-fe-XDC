import React from 'react';
import { Button } from '@contour/ui-templates/components';
import { Help } from '@contour/ui-templates/icons';
import { ContourDocUrl } from 'src/types';

const ContourHelpLink = () => (
  <Button
    icon={<Help />}
    plain
    onClick={() => {
      window.open(ContourDocUrl.EN);
    }}
  />
);

export default ContourHelpLink;
