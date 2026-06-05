export async function listGuarantees() {
  return await this.get('/guarantees/andOrDraft');
}

export async function getGuaranteeByLinearId(id) {
  return await this.get(`/guarantees/andOrDraft/${id}`);
}

export async function getGuaranteeByRef(ref) {
  return await this.get(`/guarantees/ref/${ref}`);
}

export async function uploadAttachment(file) {
  let formData = new FormData();
  formData.append('file', file);
  const hash = await this.put('/attachment/upload', {
    headers: { 'Content-Type': 'multipart/form-data' },
    data: formData
  });
  return { hash };
}

export async function downloadAttachment(hash) {
  return await this.get(`/attachment/download/${hash}`, {
    responseType: 'blob'
  });
}
