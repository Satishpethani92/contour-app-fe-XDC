import { CommonMessageInfo, GeneralMessageState } from 'src/types';

const toArray = (value?: string[] | string | null): string[] => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') return [value];
  return [];
};

/** @info note that the participant field is node-level (backend artifact), but we are actually displaying identity */
export const getAllParticipants = (
  data: GeneralMessageState | CommonMessageInfo['UIMessageData']
) => [data.author, ...toArray(data.recipients)].filter(Boolean);

export const getOnlyRecipients = (
  data: GeneralMessageState | CommonMessageInfo['UIMessageData']
) => toArray(data.recipients);
