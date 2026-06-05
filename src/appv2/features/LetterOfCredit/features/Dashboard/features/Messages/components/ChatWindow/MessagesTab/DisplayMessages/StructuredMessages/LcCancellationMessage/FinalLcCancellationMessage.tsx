import React from 'react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { generatePath } from 'react-router-dom';
import TextWithLinks from 'src/appv2/components/TextWithLinks';
import useQuery from 'src/appv2/hooks/useQuery';
import { routes as dcRoutes } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/routes';
import { isCurrentIdentityIssuingBankInLocApp } from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import { latestLocIdSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useLocId } from 'src/appv2/features/LetterOfCredit/hooks';
import { MessageContainerCard } from '../../MessageContainerCard';
import { DraftWorkflowStatus } from 'src/types';

export const FinalLcCancellationMessage = ({
  accepted,
  rejected
}: {
  accepted: boolean;
  rejected: boolean;
}) => {
  const latestLocId = useSelector(latestLocIdSelector);
  const isCurrentIdentityIssuingBank = useSelector(
    isCurrentIdentityIssuingBankInLocApp
  );
  const locId = useLocId();
  const [typeQuery] = useQuery('type');

  const viewLink = useMemo(
    () =>
      latestLocId
        ? {
            pathname: generatePath(dcRoutes.DocumentCreditLatest, {
              id: locId,
              linearId: latestLocId
            }),
            search: `?type=${typeQuery}`
          }
        : undefined,
    [latestLocId, locId, typeQuery]
  );

  const messageI18Key = useMemo(() => {
    if (accepted && isCurrentIdentityIssuingBank)
      return 'messageType:cancellationAcceptedWithLinkMessage';
    if (rejected) return 'messageType:cancellationRejectedMessage';
    return 'messageType:cancellationAcceptedMessage';
  }, [accepted, isCurrentIdentityIssuingBank, rejected]);

  return (
    <MessageContainerCard
      isReply={true}
      draftWorkflowStatus={DraftWorkflowStatus.InProgress}
    >
      <TextWithLinks i18nKey={messageI18Key} link1={viewLink} />
    </MessageContainerCard>
  );
};
