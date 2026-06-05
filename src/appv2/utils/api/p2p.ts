import { CommonMessageInfo, GeneralMessageState } from 'src/types';

/** @info note that the participant field is node-level (backend artifact), but we are actually displaying identity */
export const getAllParticipants = (
  data: GeneralMessageState | CommonMessageInfo['UIMessageData']
) => [data.author, ...data.recipients];

export const getOnlyRecipients = (
  data: GeneralMessageState | CommonMessageInfo['UIMessageData']
) => data.recipients;
