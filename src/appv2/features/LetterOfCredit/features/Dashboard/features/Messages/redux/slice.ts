import { createSlice } from '@reduxjs/toolkit';
import {
  MessagesState,
  IDENTIFIER,
  ComposeMessageAction,
  EditModeAction
} from './common';
import {
  sendMessage,
  fetchAllTypesOfMessages
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux/thunk';

const initialState: MessagesState = {
  threads: [],
  selectedThreadId: null,
  composeMessage: {
    editMode: { fromReply: false, fromForm: false },
    draftMessage: null
  },
  isChatWindowLoading: false
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    setComposeMessage(state, { payload }: ComposeMessageAction) {
      state.composeMessage = { ...state.composeMessage, ...payload };
    },
    resetComposeMessage(state) {
      state.composeMessage = initialState.composeMessage;
    },
    setEditMode(state, { payload }: EditModeAction) {
      state.composeMessage = {
        ...state.composeMessage,
        editMode: { ...state.composeMessage.editMode, ...payload }
      };
    },
    setSelectedThreadId(state, action) {
      state.selectedThreadId = action.payload;
    },
    setIsChatWindowLoading(state, action) {
      state.isChatWindowLoading = action.payload;
    }
  },
  extraReducers: builder => {
    builder.addCase(sendMessage.fulfilled, state => {
      state.composeMessage = initialState.composeMessage;
    });
    builder.addCase(fetchAllTypesOfMessages.fulfilled, (state, { payload }) => {
      state.threads = payload;
    });
  }
});

const { actions, reducer } = slice;

export const {
  setComposeMessage,
  setSelectedThreadId,
  setIsChatWindowLoading,
  resetComposeMessage,
  setEditMode
} = actions;

export default reducer;
