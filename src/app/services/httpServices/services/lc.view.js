export async function getHistoryFromAppLinId(reference) {
  const url = `/loc/${reference}/history`;
  return await this.get(url);
}

export async function getAllLcRequests() {
  const res = await this.get('/loc/all');
  return res.content;
}

export async function getLc(id) {
  const url = `/loc/andOrDraft/${id}`;
  return await this.get(url);
}

export async function getLcByAppLinearId(appLinearId) {
  const url = `/loc/appLinId/${appLinearId}/latest`;
  return await this.get(url);
}

export async function getLcRequestHistory(reference) {
  const url = `/loc/ref/${reference}/history`;
  return await this.get(url);
}

export async function getLcHistoryByLcLinearId(locLinearId) {
  return await this.get(`loc/linearId/${locLinearId}/history`);
}

export async function getLocAndOrDraftHistoryByLocLinearId(locLinearId) {
  return await this.listAll(`/loc/andOrDraft/${locLinearId}/history`);
}

export async function canCancelLc(appLinId) {
  const url = `/loc/canCancel/${appLinId}`;
  return await this.get(url);
}

export async function cancelLc(threadId, data) {
  const url = `/loc/cancel/${threadId}`;
  const options = { data };
  return await this.put(url, options);
}

/**
 * It returns an object which contains both loc application history and loc history
 * The loc history contains both loc history and loc amendment history.
 * @return {
 *      locapps:    Array<LOCAppHistoryItem>,
 *      locs:       Array<LOCAndLOCAmendmentHistoryItem>
 * }
 * @param appLinearId {String}
 */
export async function getLcAppAndAmendHistory(appLinearId) {
  const url = `/loc/${appLinearId}/history`;
  return await this.get(url);
}

/*
    BENEFICIARY REQUEST CONFIRMATION
*/
export async function requestLcConfirmation(appLinId, data) {
  const url = `/loc/${appLinId}/confirmation/request`;
  const options = { data };
  return await this.put(url, options);
}

/*
    ADVISING BANK DETERMINE IF APPROVING CONFIRMATION REQUEST
*/
export async function approveLcConfirmation(appLinId, data) {
  const url = `/loc/${appLinId}/confirmation/approve/`;
  const options = { data };
  return await this.put(url, options);
}

export async function rejectLcConfirmation(appLinId, data) {
  const url = `/loc/${appLinId}/confirmation/reject/`;
  const options = { data };
  return await this.put(url, options);
}

export async function getPermittedIssuingBanks() {
  const url = '/loc/permittedIssuingBanks';
  try {
    return await this.get(url, { timeout: 5000 });
  } catch (e) {
    return { contents: [] };
  }
}
