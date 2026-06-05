export async function getDPsByAppLinId(appLinId) {
  const url = `/dp/appLinId/${appLinId}/`;
  return await this.get(url);
}

export async function getDPAndDraft(id) {
  let url = `/dp/andOrDraft/${id}`;
  return await this.get(url);
}

// DEVNOTE: return un-consumed state or drafts.
// 404 - No un-consumed state or drafts.
export async function getDPAndDraftLatest(id) {
  let url = `/dp/linearId/${id}/latest`;
  return await this.get(url);
}

export async function getDPHistoryByLinearId(id) {
  return await this.listAll(`/dp/andOrDraft/${id}/history`);
}

export async function submitDP(data) {
  let url = '/dp/submit';
  let options = { data };
  return await this.put(url, options);
}

export async function resubmitDP(reference, data) {
  let url = `/dp/resubmit/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function getBillInstructions(reference) {
  let url = `/dp/billInstructions/${reference}`;
  return await this.get(url);
}

export async function checkDiscrepancies(data) {
  let url = '/dp/discrepancies';
  let options = { data };
  return await this.put(url, options);
}

// **********
// APPLICANT
// **********
export async function applicantWaiveDiscrepancies(reference, data) {
  let url = `/dp/applicant/waiveDiscrepancies/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function applicantRejectDiscrepancies(reference, data) {
  let url = '/dp/applicant/rejectDiscrepancies/' + reference;
  let options = { data };
  return await this.put(url, options);
}

export async function createBillInstructions(reference, data) {
  let url = '/dp/applicant/billInstructions/' + reference;
  let options = { data };
  return await this.put(url, options);
}

// **********
// ISSUING BANK
// **********
export async function acceptDP(reference, data) {
  let url = `/dp/issuer/acceptPresentation/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function notifyDiscrepancies(reference, data) {
  let url = `/dp/issuer/notifyDiscrepancies/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function acceptWaiver(reference, data) {
  let url = `/dp/issuer/acceptWaiver/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function closeDp(reference, data) {
  let url = `/dp/issuer/close/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function releaseDocuments(reference, data) {
  let url = `/dp/issuer/releaseDocuments/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function setPaymentDueDate(reference, data) {
  let url = `/dp/issuer/setPaymentDueDate/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function setPaymentDueDateAndReleaseDoc(reference, data) {
  let url = `/dp/issuer/setPaymentDueDateAndReleaseDoc/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

// **********
// ADVISING BANK
// **********
export async function forwardDP(reference, data) {
  let url = `/dp/bank/forward/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

export async function returnDP(reference, data) {
  let url = `/dp/bank/return/${reference}`;
  let options = { data };
  return await this.put(url, options);
}

/**
 * Get Notice of discrepancies linked to the given reference
 * @param reference {string}
 */
export async function getNODById(id) {
  let url = `/nod/linearId/${id}/latest`;
  return await this.get(url);
}

/**
 * Get Advice of refusal by given reference
 * @param reference {string}
 */
export async function getAORById(id) {
  let url = `/aor/linearId/${id}/latest`;
  return await this.get(url);
}

export async function getAuditTrailByLinearId(linearId) {
  let url = `/dp/audit/${linearId}`;
  return await this.get(url);
}

export async function autosave(key, data) {
  let url = `/dp/submit/wip/${key}`;
  let options = { data };
  return await this.put(url, options);
}

export async function loadAutosave(key) {
  let url = `/dp/submit/wip/${key}`;
  return await this.get(url);
}
