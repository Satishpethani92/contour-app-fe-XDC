// SEND
// Using POST method
export async function sendAdviceOfDischarge(data) {
  let url = '/messages/adviceOfDischarge';
  let options = { data };
  return await this.post(url, options);
}

export async function sendAdviceOfReimbursement(data) {
  let url = '/messages/adviceOfReimbursement';
  let options = { data };
  return await this.post(url, options);
}

export async function sendAdviceOfRefusal(data) {
  return await this.post('/messages/adviceOfRefusal', { data });
}

export async function sendAuthorisationToPayAcceptOrNegotiate(data) {
  let url = '/messages/authorisationToPayAcceptOrNegotiate';
  let options = { data };
  return await this.post(url, options);
}

export async function sendBillInstructions(data) {
  let url = '/messages/billInstructions';
  let options = { data };
  return await this.post(url, options);
}

export async function sendGeneralMessage(data) {
  let url = '/messages/generalMessage';
  let options = { data };
  return await this.post(url, options);
}

export async function sendInstructionsToNominatedBank(data) {
  let url = '/messages/instructionsToNominatedBank';
  let options = { data };
  return await this.post(url, options);
}

export async function sendNoticeOfDiscrepancies(data) {
  let url = '/messages/noticeOfDiscrepancies';
  let options = { data };
  return await this.post(url, options);
}

export async function sendRemittanceInstructions(data) {
  let url = '/messages/remittanceInstructions';
  let options = { data };
  return await this.post(url, options);
}

export async function sendLcCancellation(id, data) {
  let url = `/messages/lcCancellation/${id}`;
  let options = { data };
  return await this.post(url, options);
}

export async function replyTo(id, data) {
  let url = `/messages/reply/${id}`;
  let options = { data };
  return await this.post(url, options);
}

export async function replyLcCancellationTo(id, data) {
  let url = `/messages/lcCancellation/reply/${id}`;
  let options = { data };
  return await this.post(url, options);
}

export async function saveWip(id, data) {
  let url = `/messages/wip/submit/${id}`;
  let options = { data };
  return await this.put(url, options);
}

// GET
// Using GET method
export async function getAllMessages() {
  const res = await this.get('/messages/andOrDraft');
  return res.content;
}

export async function getMessageByLinearId(id) {
  let url = `/messages/andOrDraft/${id}`;
  return await this.get(url);
}

export async function getMessageHistoryByLinearId(id) {
  const res = await this.get(`/messages/andOrDraft/${id}/history`);
  return res.content;
}

export async function getMessageByReference(ref) {
  let url = `/messages/ref/${ref}`;
  return await this.get(url);
}

export async function getMessageHistoryByReference(ref) {
  let url = `/messages/ref/${ref}/history`;
  return await this.get(url);
}

export async function getMessageById(id) {
  let url = `/messages/${id}`;
  return await this.get(url);
}

export async function getMessagesByType(appLinId, p2pType) {
  const url = `/messages/appLinId/${appLinId}/types/${p2pType}`;

  return await this.get(url);
}

export async function setThreadRead(threadID) {
  const url = '/messages/thread/read';
  let options = {
    data: {
      threadID
    }
  };
  return await this.post(url, options);
}

export async function setThreadUnread(threadID) {
  const url = '/messages/thread/unread';
  let options = {
    data: {
      threadID
    }
  };
  return await this.post(url, options);
}
