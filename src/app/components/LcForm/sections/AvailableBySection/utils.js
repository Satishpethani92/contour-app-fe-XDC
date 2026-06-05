export const formatFieldPath = (typeCredit, field) => {
  return `typeCredits.${typeCredit}.availableCreditsProps.${field}`; // e.g. "typeCredits.ACCEPTANCE.availableCreditsProps.drawee"
};

export const buildMap = (array, key) => {
  const result = new Map();
  if (Array.isArray(array)) {
    array.forEach(it => {
      result.set(it[key], it);
    });
  }
  return result;
};

// distinguish from payment conditions which is under label "typeCreditsCondition"
export const isTypeCreditsArrayField = path => {
  const regex = new RegExp(/typeCredits\..+/);
  return path.match(regex);
};
