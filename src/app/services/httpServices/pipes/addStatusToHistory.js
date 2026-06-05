import { addStatusToSingleResponse } from './addStatusToSingleResponse';

export function addStatusToHistory(histories) {
  return histories.map(history =>
    addStatusToSingleResponse({ response: history })
  );
}
