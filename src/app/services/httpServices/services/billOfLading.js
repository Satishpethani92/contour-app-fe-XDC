export async function getAllBolero() {
  return await this.get('/bol/bolero/bbl/all');
}

export async function getBoleroById(documentOriginRID, generalID) {
  return await this.get('/bol/bolero/bbl/details', {
    params: { docIdRID: documentOriginRID, docIdGeneralId: generalID }
  });
}

export async function getAllBol() {
  return await this.listAll('/bol/all');
}

export async function getAllBolWithDraft() {
  return await this.listAll('/bol/andOrDraft');
}

export async function getBolWithDraftById(linearId) {
  return await this.get(`/bol/andOrDraft/${linearId}`);
}

export async function getBol(linearId) {
  let url = `/bol/linearId/${linearId}/latest`;
  return await this.get(url);
}

export async function getBolBBLAttachment(docIdRID, docIdGeneralId, version) {
  let url = '/bol/bolero/bbl/attachment';
  let params = { docIdRID, docIdGeneralId };
  if (version && typeof version === 'string') {
    params.version = version;
  }
  let options = {
    params: params,
    responseType: 'blob'
  };

  return await this.get(url, options);
}

export async function getBolBBLActive() {
  let url = '/bol/bolero/bbl/active';
  return await this.get(url);
}

export async function getBolHistory(id) {
  let url = `/bol/history/${id}`;
  return await this.get(url);
}

export async function getBoleroRID(party) {
  let url = '/bol/bolero/rid/';
  let options = { params: { node: party } };
  const rID = await this.get(url, options);
  return rID && rID.toLowerCase();
}

export async function transferTitle(reference, data) {
  let url = `/bol/transferholder/${reference}`;
  let options = {
    data: data,
    headers: { 'content-type': 'application/json' }
  };
  return await this.put(url, options);
}

export async function surrender(reference) {
  let url = `/bol/surrender/${reference}`;
  return await this.put(url);
}

export async function switchToPaper(reference) {
  let url = `/bol/switchToPaper/${reference}`;
  return await this.put(url);
}

export async function surrenderBolero(id, data) {
  return await this.put('/bol/bolero/surrender', { data });
}

export async function switchBoleroToPaper(id, data) {
  return await this.put('/bol/bolero/switchToPaper', { data });
}

export async function nameBoleroHolderToOrder(id, data) {
  return await this.put('/bol/bolero/nameSelfHolderToOrder', { data });
}

export async function externalFix(ref, messageId) {
  let url = `/bol/bolero/externalfix/${ref}`;
  let options = {
    params: { messageId }
  };
  return await this.put(url, options);
}

export async function getBoleroByRef(ref) {
  return await this.get(`/bol/ref/${ref}`);
}
