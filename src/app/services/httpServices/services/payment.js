// PAYMENT RELATED
export async function getInstructionToAdviserByRef(reference) {
  let url = `/dp/payment/instructionToAdviser/${reference}`;
  return await this.get(url);
}

export async function getNegotiationTerms(reference) {
  let url = `/dp/payment/negotiationTerms/${reference}`;
  return await this.get(url);
}

export async function getRemittanceInstructionsByRef(reference) {
  let url = `/dp/payment/remittanceInstructions/${reference}`;
  return await this.get(url);
}
