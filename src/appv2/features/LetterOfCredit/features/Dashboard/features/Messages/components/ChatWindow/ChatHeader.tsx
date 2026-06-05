import React from 'react';
import {
  Box,
  Tab,
  Tabs,
  TabsProps,
  Text
} from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import HorizontalExpandableList from 'src/appv2/components/HorizontalExpandableList';
import { getIdentityDisplayNamefromMembershipSnapshot } from 'src/appv2/features/LetterOfCredit/api/transform';
import { latestLocOrLocAppSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { getAllParticipants } from 'src/appv2/utils/api/p2p';
import { ThreadsToUI } from 'src/types';
import styled from 'styled-components';
import { useAppI18nContext } from '../../i18n';

const StyledTabs = styled(Tabs)`
  > div {
    border-bottom: 0px;
  }
`;

const ChatHeader = ({
  headerTabs,
  activeIndex,
  onActive,
  selectedThread
}: Pick<TabsProps, 'activeIndex' | 'onActive'> & {
  headerTabs: {
    index: string;
    title: string;
    content: React.ReactNode;
  }[];
  selectedThread: ThreadsToUI;
}) => {
  const mt = useAppI18nContext();
  const latestLoc = useSelector(latestLocOrLocAppSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const { subject } = selectedThread.firstMessage.UIMessageData;

  const to = useMemo(() => {
    const participants = getAllParticipants(
      selectedThread.firstMessage.UIMessageData
    );
    return participants
      .filter(p => p !== currentIdentity?.party)
      .map(p => getIdentityDisplayNamefromMembershipSnapshot(latestLoc, p));
  }, [
    currentIdentity?.party,
    latestLoc,
    selectedThread.firstMessage.UIMessageData
  ]);

  return (
    <Box
      flex
      direction="row"
      pad={{ horizontal: 'large', top: 'large', bottom: 'small' }}
      border="bottom"
    >
      <Box direction="column" basis="2/3">
        <Text weight={600} wordBreak="break-word">
          {mt('messageWithPrefix', {
            context: selectedThread.dcVersion,
            count: selectedThread.dpSequenceNumber,
            message: mt(subject)
          })}
        </Text>
        <HorizontalExpandableList
          list={to}
          label={mt('selectedMessage', { context: 'headerTo' })}
          showMoreLabelWithCount={count =>
            mt('selectedMessage', {
              context: 'headerToShowMore',
              count: count
            })
          }
          size="small"
          color="ironGrey"
        />
      </Box>
      <Box flex={{ grow: 1 }} direction="row" justify="end" align="start">
        <StyledTabs activeIndex={activeIndex} onActive={onActive}>
          {headerTabs.map((tab, index) => (
            <Tab title={tab.title} key={index} index={tab.index} />
          ))}
        </StyledTabs>
      </Box>
    </Box>
  );
};

export default ChatHeader;
