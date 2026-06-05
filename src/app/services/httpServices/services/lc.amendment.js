/**
 * Common flow
 */

export async function getAllAmendmentsByAppLinearId(appLinearId) {
  return await this.get(`/locamend/appLinId/${appLinearId}/all`);
}

export async function getAmendmentAndOrDraftByLinearId(linearId) {
  return await this.get(`/locamend/andOrDraft/${linearId}`);
}

// export async function getAndOrDraftAmendmentByAppLinearId(appLinearId) {
//     return await this.get(`/locamend/andOrDraft/appLinId/${appLinearId}`);
// }

export async function getAmendmentHistoryByRef(ref) {
  return await this.get(`/locamend/ref/${ref}/history`);
}

export async function getLocAmendmentAndOrDraftHistoryByLinearId(linearId) {
  return await this.listAll(`/locamend/andOrDraft/${linearId}/history`);
}

/**
 * Applicant flows
 */

export async function proposeAmendmentToBeneficiary(appLinearId, data) {
  return await this.post(
    `/locamend/applicant/proposal/${appLinearId}/to/beneficiary`,
    { data }
  );
}

export async function proposeAmendmentToIssuer(appLinearId, data) {
  return await this.post(
    `/locamend/applicant/proposal/${appLinearId}/to/issuer`,
    { data }
  );
}

export async function editAmendmentToBeneficiary(ref, data) {
  return await this.put(
    `/locamend/applicant/negotiation/${ref}/edit/to/beneficiary`,
    { data }
  );
}

export async function editAmendmentToIssuer(ref, data) {
  return await this.put(
    `/locamend/applicant/negotiation/${ref}/edit/to/issuer`,
    { data }
  );
}

export async function acceptAmendmentByApplicant(ref, data) {
  return await this.put(`/locamend/applicant/negotiation/${ref}/accept`, {
    data
  });
}

export async function rejectAmendmentByApplicant(ref, data) {
  return await this.put(`/locamend/applicant/negotiation/${ref}/reject`, {
    data
  });
}

/**
 * Beneficiary flows
 */

export async function proposeAmendmentToApplicant(appLinearId, data) {
  return await this.post(`/locamend/beneficiary/proposal/${appLinearId}`, {
    data
  });
}

export async function editAmendmentToApplicant(ref, data) {
  return await this.put(`/locamend/beneficiary/negotiation/${ref}/edit`, {
    data
  });
}

export async function acceptAmendmentByBeneficiary(ref, data) {
  return await this.put(`/locamend/beneficiary/negotiation/${ref}/accept`, {
    data
  });
}

export async function rejectAmendmentByBeneficiary(ref, data) {
  return await this.put(`/locamend/beneficiary/negotiation/${ref}/reject`, {
    data
  });
}

export async function confirmAmendmentByBeneficiary(ref, data) {
  return await this.put(`/locamend/beneficiary/conclusion/${ref}/accept`, {
    data
  });
}

export async function rejectConfirmingAmendmentByBeneficiary(ref, data) {
  return await this.put(`/locamend/beneficiary/conclusion/${ref}/reject`, {
    data
  });
}

/**
 * Bank flows
 */

export async function endorseAmendmentByBank(ref, data) {
  return await this.put(`/locamend/bank/endorsement/${ref}/accept`, { data });
}

export async function rejectAmendmentByBank(ref, data) {
  return await this.put(`/locamend/bank/endorsement/${ref}/reject`, { data });
}

/**
 * Issuing bank flow
 */

export async function returnAmendmentByIssuer(ref, data) {
  return await this.put(`/locamend/issuer/endorsement/${ref}/return`, { data });
}
