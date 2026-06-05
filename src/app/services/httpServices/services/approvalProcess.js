export async function createApprovalProcess(data) {
  let url = '/approval-process';

  let newDataWithoutIdField = {
    ...data,
    steps: data.steps.map(item => {
      return {
        level: item.level,
        roles: item.roles,
        minApprovals: item.minApprovals
      };
    })
  };
  let options = { data: newDataWithoutIdField };
  return await this.post(url, options);
}

export async function getAPList({ productAccess, currencyCode }) {
  let url = `/approval-process?productAccess=${productAccess}&currencyCode=${currencyCode}`;
  return this.get(url);
}

export async function getAPByID(id) {
  let url = `/approval-process/${id}`;
  return await this.get(url);
}

export async function deleteAPByID(id) {
  let url = `/approval-process/${id}`;
  return await this.delete(url);
}

export async function validRange(
  productAccess,
  currency,
  min_amount,
  max_amount
) {
  let url = `approval-process/valid-range?productAccess=${productAccess}&currencyCode=${currency}&minAmount=${min_amount}&maxAmount=${max_amount}`;
  return await this.get(url);
}

export async function UnassignedRange({ type, currencyCode }) {
  let url = `approval-process/unassigned-range?productAccess=${type}&currencyCode=${currencyCode}`;
  return await this.get(url);
}

export async function ValidateApprovalProcess(validateActionObject) {
  let url = `approval-process/validate`;
  let options = { data: validateActionObject };
  return await this.post(url, options);
}

export async function DefaultMakerRole(productAccess) {
  let url = `approval-process/default-maker?productAccess=${productAccess}`;
  return await this.get(url);
}
