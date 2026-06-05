import { USER_ROLE } from '../../appv2/constant/User';

export const isBankInvolvedInLc = (bank, lcParties) => {
  if (!bank || !lcParties) {
    return false;
  }

  return (
    bank === lcParties.issuer ||
    bank === lcParties.advisingBank ||
    bank === lcParties.confirmingBank ||
    bank === lcParties.availableWithBank
  );
};

const getDpBankRoleEnum = role => {
  switch (role) {
    case USER_ROLE.presentingBank:
      return 4;
    case USER_ROLE.nominatedBank:
      return 3;
    case USER_ROLE.confirmingBank:
      return 2;
    case USER_ROLE.issuingBank:
      return 1;
    default:
      return 0;
  }
};

export const isBankABeforeBankBInDp = (bankARole, bankBRole) => {
  const bankARoleEnum = getDpBankRoleEnum(bankARole);
  const bankBRoleEnum = getDpBankRoleEnum(bankBRole);
  return bankARoleEnum > bankBRoleEnum;
};
