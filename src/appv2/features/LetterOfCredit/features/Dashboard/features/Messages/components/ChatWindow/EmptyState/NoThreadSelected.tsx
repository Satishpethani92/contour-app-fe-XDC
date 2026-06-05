import React from 'react';
import { Messages } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../../../i18n';
import EmptyPageContainer from './EmptyPageContainer';

const NoThreadSelected = () => {
  const mt = useAppI18nContext();
  return (
    <EmptyPageContainer
      icon={<Messages size="large" color="white" />}
      title={mt('noThreadSelected', { context: 'title' })}
      subTitle={mt('noThreadSelected', { context: 'subTitle' })}
    />
  );
};

export default NoThreadSelected;
