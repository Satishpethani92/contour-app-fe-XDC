function getAmount(amount) {
  if (amount) {
    return amount.split(' ');
  }

  return ['', ''];
}

function getTolerance(tolerance) {
  if (tolerance) {
    return tolerance.replace(/[()]/g, '').split(', ');
  }

  return [0, 0];
}

function documentRequired(documents, type) {
  if (
    !documents ||
    Object.prototype.toString.call(documents) !== '[object Array]'
  ) {
    return false;
  }

  return documents.find(doc => doc.documentType === type);
}

const LCFormConversion = {
  getAmount,
  getTolerance,
  documentRequired
};

export { LCFormConversion };
