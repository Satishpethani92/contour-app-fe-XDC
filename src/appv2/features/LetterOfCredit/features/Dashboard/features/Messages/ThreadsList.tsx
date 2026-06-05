import React from 'react';
import { useSelector } from 'react-redux';
import { ThreadsToUI } from 'src/types';
import ThreadItem from './components/Threads/ThreadItem';
import {
  fetchAllTypesOfMessages,
  isComposeMessageModeSelector,
  isEditingDraftMessageFromFormSelector,
  selectedThreadIdSelector,
  selectThread
} from './redux';
import DraftThreadItem from './components/Threads/DraftThreadItem';
import { useAppDispatch } from 'src/store';

type ThreadListProps = {
  threads?: ThreadsToUI[];
};

const ThreadsList = ({ threads }: ThreadListProps) => {
  const selectedThreadId = useSelector(selectedThreadIdSelector);
  const isComposeMessageMode = useSelector(isComposeMessageModeSelector);
  const isEditingDraftMessage = useSelector(
    isEditingDraftMessageFromFormSelector
  );
  const [dispatch] = useAppDispatch();

  return (
    <>
      {isComposeMessageMode && !isEditingDraftMessage && <DraftThreadItem />}
      {threads?.length
        ? threads.map(thread => (
            <ThreadItem
              thread={thread}
              key={thread.threadId.id}
              isThreadSelected={thread.threadId.id === selectedThreadId}
              selectThread={async id => {
                await dispatch(fetchAllTypesOfMessages());
                await dispatch(selectThread(id));
              }}
            />
          ))
        : null}
    </>
  );
};

export default ThreadsList;
