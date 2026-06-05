export async function createDraft(data) {
  return await this.post('/guarantees/applicant/draft', { data });
}

export async function createGuarantee(data) {
  return await this.post('/guarantees/applicant/submit', { data });
}

export async function issueGuarantee(ref, data) {
  return await this.put(`/guarantees/issuer/${ref}/issue`, { data });
}

export async function endorseGuarantee(ref, data) {
  return await this.put(`/guarantees/beneficiary/${ref}/accept`, { data });
}

export async function returnGuaranteeToApplicantByBeneficiary(ref, data) {
  return await this.put(`/guarantees/beneficiary/${ref}/reject`, { data });
}

export async function returnGuaranteeToApplicantByIssuingBank(ref, data) {
  return await this.put(`/guarantees/issuer/${ref}/return`, { data });
}

export async function adviseGuarantee(ref, data) {
  return await this.put(`/guarantees/advisor/${ref}/advise`, { data });
}

export async function rejectGuaranteeAdvisoryByAdvisingBank(ref, data) {
  return await this.put(`/guarantees/advisor/${ref}/reject`, { data });
}
