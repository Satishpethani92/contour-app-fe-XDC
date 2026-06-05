import React from 'react';
import { useState, useMemo, useEffect } from 'react';
import { Grid } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import {
  areThereAnyThreadsPresentSelector,
  isComposeMessageModeSelector,
  selectedThreadIdSelector
} from './redux';
import ChatHeader from './components/ChatWindow/ChatHeader';
import CreateMessageForm from './CreateMessageForm';
import MessagesTab from './components/ChatWindow/MessagesTab/MessagesTab';
import FilesTab from './components/ChatWindow/FilesTab/FilesTab';
import { useAppI18nContext } from './i18n';
import NoMessagesYet from './components/ChatWindow/EmptyState/NoMessagesYet';
import NoThreadSelected from './components/ChatWindow/EmptyState/NoThreadSelected';
import { useThread } from './hooks';
import { useAppDispatch } from 'src/store';

import { getExecuteDraftStatus } from 'src/appv2/services';
import { Optional } from 'src/appv2/utils/optional';
import { DraftWorkflowStatus } from 'src/types';
import { fetchAllTypesOfMessages } from './redux';

const EXECUTED_DRAFT_STATUSES: Array<string> = [
  DraftWorkflowStatus.Failed,
  DraftWorkflowStatus.Completed
];

const ChatWindow = ({ selectedThreadId }: { selectedThreadId: string }) => {
  const mt = useAppI18nContext();
  const chatTabs = useMemo(
    () => [
      {
        index: mt('tabs', { context: 'messages' }),
        title: 'Messages',
        content: MessagesTab as any
      },
      {
        index: mt('tabs', { context: 'files' }),
        title: 'Files',
        content: FilesTab as any
      }
    ],
    [mt]
  );

  const [activeTabIndex, setActiveTabIndex] = useState<string | number>(
    chatTabs[0].index
  );
  const TabContent = useMemo(
    () => chatTabs.filter(tab => tab.index === activeTabIndex)[0].content,
    [activeTabIndex, chatTabs]
  );
  const { selectedThread } = useThread(selectedThreadId);
  const [dispatch] = useAppDispatch();
  useEffect(() => {
    if (selectedThread) {
      const handle = setInterval(async () => {
        for (const msg of selectedThread.messages) {
          if (msg.draftData) {
            const draftExecutionStatus = Optional.ofNullable(msg.message.drafts)
              .map(it => it[0])
              .map(it => it.action)
              .map(it => it.id)
              .map(getExecuteDraftStatus)
              .map(async it => (await it).status);
            draftExecutionStatus.ifPresent(async it => {
              if (EXECUTED_DRAFT_STATUSES.includes(await it)) {
                dispatch(fetchAllTypesOfMessages());
              }
            });
          }
        }
      }, 2000);
      return () => clearInterval(handle);
    }
  }, [selectedThreadId, selectedThread, dispatch]);

  if (!selectedThread) return <NoThreadSelected />;

  return (
    <Grid rows={['minmax(min-content, max-content)', 'auto']} fill>
      <ChatHeader
        headerTabs={chatTabs}
        activeIndex={activeTabIndex}
        onActive={activeIndex => setActiveTabIndex(activeIndex)}
        selectedThread={selectedThread}
      />
      <TabContent selectedThread={selectedThread} />
    </Grid>
  );
};

const ChatWindowConnected = () => {
  const isComposeMessageMode = useSelector(isComposeMessageModeSelector);
  const selectedThreadId = useSelector(selectedThreadIdSelector);
  const isThereAnyThreadsPresent = useSelector(
    areThereAnyThreadsPresentSelector
  );
  if (isComposeMessageMode) return <CreateMessageForm />;
  if (selectedThreadId)
    return <ChatWindow selectedThreadId={selectedThreadId} />;
  if (!isThereAnyThreadsPresent) return <NoMessagesYet />;
  return <NoThreadSelected />;
};

export default ChatWindowConnected;
