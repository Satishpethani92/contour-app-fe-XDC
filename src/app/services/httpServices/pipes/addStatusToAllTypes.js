import { $expose } from 'Tools';

import { addStatusToSingleResponse } from './addStatusToSingleResponse';

export function addStatusToAllTypes(response) {
  let newResponse = response;
  let content = response.content || [];

  content = content.map((item, index) => {
    return {
      index: index,
      dpList: item.dpList.map(dp =>
        addStatusToSingleResponse({ response: dp })
      ),
      locApp: addStatusToSingleResponse({
        response: item.locApp,
        locAmend: item.locAmend
      }),
      locList: item.locList.map(loc =>
        addStatusToSingleResponse({ response: loc })
      ),
      locAmend: item.locAmend,
      recordedTime: item.recordedTime,
      uuid: item.uuid
    };
  });

  newResponse.content = content;

  $expose('allTypes', newResponse);
  return newResponse;
}
