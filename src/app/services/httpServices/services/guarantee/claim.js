export async function listClaimsByGuaranteeId(guaranteeId) {
  return await this.get(`/guarantees/${guaranteeId}/claims/andOrDrafts`);
}

export async function createClaim(data) {
  return await this.put('/claims/submit', { data });
}

export async function resubmitClaim(ref, data) {
  return await this.put(`/claims/${ref}/resubmit`, { data });
}

export async function adviseClaim(ref, data) {
  return await this.put(`/claims/advisor/${ref}/advise`, { data });
}

export async function returnClaimByAdvisingBank(ref, data) {
  return await this.put(`/claims/advisor/${ref}/return`, { data });
}

export async function settleClaim(ref, data) {
  return await this.put(`/claims/issuer/${ref}/settle`, { data });
}

export async function returnClaimByIssuingBank(ref, data) {
  return await this.put(`/claims/issuer/${ref}/return`, { data });
}
