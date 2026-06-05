import { PIPE } from '../pipes';

/*
    GETTER
*/
export async function getLcApp(id) {
  const url = `/locapp/andOrDraft/${id}`;
  const response = await this.get(url);
  return PIPE.addStatusToSingleResponse({ response });
}

export async function getLcAppAndOrDraft(id) {
  const url = `/locapp/andOrDraft/${id}`;
  return await this.get(url);
}

export async function getLocAppAndOrDraftHistory(appLinearId) {
  return await this.listAll(`/locapp/andOrDraft/${appLinearId}/history`);
}

export async function getLatestLocAppState(linearId) {
  return await this.get(`/locapp/linearId/${linearId}/latest`);
}

export async function getLcAppHistory(id) {
  const url = `/locapp/linearId/${id}/history`;
  return await this.get(url);
}

export async function getLcHistory(id) {
  const url = `/locapp/linearId/${id}/history`;
  const response = await this.get(url);
  return PIPE.addStatusToHistory(response);
}

export async function getAllLcAppRequests() {
  const res = await this.get('/locapp/all');
  return res.content;
}

export async function getLcApplicationHistory(reference) {
  const url = `/locapp/ref/${reference}/history`;
  return await this.get(url);
}

/*
    APPLICANT APPLY LC REQUEST
*/
export async function createLcAppToBeneficiary(data) {
  const url = '/locapp/apply';
  const options = { data };
  return await this.put(url, options);
}

export async function createLcAppToIssuer(data) {
  const url = '/locapp/apply/bypass';
  const options = { data };
  return await this.put(url, options);
}

/*
    APPLICANT * COUNTER-PARTY
*/
export async function approveLcApp(reference, data) {
  const url = `/locapp/approve/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function rejectLcApp(reference, data = {}) {
  const url = `/locapp/reject/${reference}`;
  return await this.put(url, data);
}

export async function updateLcApp(reference, data) {
  const url = `/locapp/update/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function updateLcAppToIssuer(reference, data) {
  const url = `/locapp/update/bypass/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function discardLcApp(reference, data) {
  const url = `/locapp/cancel/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function createAmend(ref, data) {
  const url = `/locapp/amend/${ref}`;
  const options = { data };
  return await this.put(url, options);
}

export async function rejectAmend(ref, data) {
  const url = `/locapp/rejectAmend/${ref}`;
  const options = { data };
  return await this.put(url, options);
}

/*
    ISSUING BANK
*/
export async function issuerApproveLcApp(reference, data) {
  const url = `/locapp/issuer/approve/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function issuerRejectLcApp(reference, data) {
  const url = `/locapp/issuer/reject/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function confirmationPartyWithConfirmation(reference, data) {
  const url = `/locapp/requestedConfirmationParty/advise/${reference}/withConfirmation`;
  const options = { data };
  return await this.put(url, options);
}

export async function confirmationPartyWithoutConfirmation(reference, data) {
  const url = `/locapp/requestedConfirmationParty/advise/${reference}/withoutConfirmation`;
  const options = { data };
  return await this.put(url, options);
}

export async function confirmationPartyRejectLcApp(reference, data) {
  const url = `/locapp/requestedConfirmationParty/reject/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

/*
    AVAILABLE WITH BANK
*/
export async function availableWithBankApproveLcApp(reference, data) {
  const url = `/locapp/availableWithBank/approve/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function availableWithBankRejectLcApp(reference, data) {
  const url = `/locapp/availableWithBank/reject/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

/*
    ADVISEING BANK
*/
export async function adviserApproveLcApp(reference, data) {
  const url = `/locapp/advisingBank/approve/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

export async function adviserRejectLcApp(reference, data) {
  const url = `/locapp/advisingBank/reject/${reference}`;
  const options = { data };
  return await this.put(url, options);
}

/*
    OLD API
    NOTE: following apis would be deprecated
*/
export async function approveLcAppRequest(reference) {
  const url = `/locapp/beneficiary/approve/${reference}`;
  return await this.put(url);
}
