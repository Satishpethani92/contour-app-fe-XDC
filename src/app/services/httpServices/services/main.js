import { PIPE } from '../pipes';

export async function uploadFiles(files) {
  let url = '/attachment/upload';
  let options = {
    headers: { 'Content-Type': 'multipart/form-data' },
    data: files
  };
  return await this.put(url, options);
}

export async function getFile(id) {
  let url = `/attachment/download/${id}.pdf`;
  let options = { responseType: 'blob' };
  return await this.get(url, options);
}

export async function getDefinitions() {
  let url = '/defs/enums';
  return await this.get(url);
}

export async function getInvoiceByInvoiceId(invoiceId, includeConsumed = true) {
  let url = `/invoice/linearId/${invoiceId}/latest`;
  return await this.get(url, {
    params: { includeConsumed: !!includeConsumed }
  });
}

export async function getAllTypes() {
  let url = '/loc/alltypes';
  let options = { params: { size: 100, page: 1 } };
  let response = await this.get(url, options);
  return PIPE.addStatusToAllTypes(response);
}

export async function getAllTypesOfPage(page = 1, productAccess) {
  let url = '/loc/alltypes';
  let options = { params: { size: 10, page, productAccess } };
  let response = await this.get(url, options);
  return PIPE.addStatusToAllTypes(response);
}

export async function getRecentDcs() {
  let url = '/loc/lastApproved';

  let options = {
    params: {
      size: 5
    }
  };
  let response = await this.get(url, options);
  return response;
}

export async function listDcInRows(productAccess, page, searchTerm = '') {
  const keyword = searchTerm.trim();
  return await this.get('/loc/alltypes', {
    params: { size: 20, page, productAccess, keyword }
  });
}

export async function getAllBNTypes() {
  let url = '/bn/active';
  return await this.get(url);
}

export async function getAllBNCordaVersions() {
  return await this.get('/bn/cordappVersions');
}

export async function getDraft(draftId) {
  let url = `/draft/${draftId}`;
  return await this.get(url);
}

export async function updateDraft(draftId, data) {
  let url = `/draft/${draftId}`;
  let options = { data };
  return await this.put(url, options);
}

export async function deleteDraft(draftId) {
  let url = `/draft/${draftId}`;
  return await this.delete(url);
}

export async function responseDraft(draftId, data) {
  return await this.post(`/draft/respond/${draftId}`, { data });
}

export async function getTemplates() {
  return await this.get('/templates/all');
}

export async function createTemplate(title, payload, starred) {
  return await this.post('/templates/', { data: { title, payload, starred } });
}

export async function updateTemplate(id, title, payload, starred) {
  return await this.put(`/templates/${id}`, {
    data: { title, payload, starred }
  });
}

export async function getTemplateById(id) {
  return await this.get(`/templates/${id}`);
}

export async function pinTemplate(id) {
  return await this.put(`/templates/${id}/pin`);
}

export async function unpinTemplate(id) {
  return await this.put(`/templates/${id}/unpin`);
}

export async function deleteTemplate(id) {
  return await this.delete(`/templates/${id}`);
}
