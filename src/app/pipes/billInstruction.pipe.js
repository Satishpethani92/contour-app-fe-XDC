export function toForm(data) {
  let convertedData = {
    applicant: data.applicant,
    issuer: data.issuer,
    settlementMethod: data.settlementMethod,
    accountToDebit: data.accountToDebit,
    otherInstructions: data.otherInstructions,
    amount: data.amount
  };

  return convertedData;
}

export function fromForm(formdata) {
  let data = {
    applicant: formdata.applicant, // not sure why this need to be sent now as the dp has all the information already
    issuer: formdata.issuer, // not sure why this need to be sent now as the dp has all the information already
    amount: formdata.amount,
    accountToDebit: formdata.accountToDebit,
    settlementMethod: formdata.settlementMethod,
    otherInstructions: formdata.otherInstructions
  };

  return data;
}
