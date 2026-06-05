import React from 'react';
import { Inbox } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../../../i18n';
import EmptyPageContainer from './EmptyPageContainer';

const NoMessagesYet = () => {
  const mt = useAppI18nContext();
  return (
    <EmptyPageContainer
      icon={<Inbox size="large" color="white" />}
      title={mt('noMessagesYet', { context: 'title' })}
      subTitle={mt('noMessagesYet', { context: 'subTitle' })}
    />
  );
};

export default NoMessagesYet;
