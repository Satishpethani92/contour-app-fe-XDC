export async function acceptGuaranteeExtensionByApplicant(ref, data) {
  return await this.put(`/guarantees/applicant/${ref}/extensions/accept`, {
    data
  });
}

export async function rejectGuaranteeExtensionByApplicant(ref, data) {
  return await this.put(`/guarantees/applicant/${ref}/extensions/reject`, {
    data
  });
}

export async function requestGuaranteeExtension(ref, data) {
  return await this.put(`/guarantees/beneficiary/${ref}/extensions`, { data });
}

export async function acceptGuaranteeExtensionByIssuingBank(ref, data) {
  return await this.put(`/guarantees/issuer/${ref}/extensions/accept`, {
    data
  });
}

export async function rejectGuaranteeExtensionByIssuingBank(ref, data) {
  return await this.put(`/guarantees/issuer/${ref}/extensions/reject`, {
    data
  });
}
