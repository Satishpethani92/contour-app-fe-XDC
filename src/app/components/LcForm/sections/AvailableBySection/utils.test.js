import { TYPE_CREDIT } from './constants';
import { formatFieldPath, isTypeCreditsArrayField } from './utils';

describe('formatFieldPath', () => {
  it('should format field path with type credit and field', () => {
    expect(formatFieldPath(TYPE_CREDIT.ACCEPTANCE, 'drawee')).toBe(
      `typeCredits.${TYPE_CREDIT.ACCEPTANCE}.availableCreditsProps.drawee`
    );
    expect(formatFieldPath(TYPE_CREDIT.ACCEPTANCE, 'draftsAt')).toBe(
      `typeCredits.${TYPE_CREDIT.ACCEPTANCE}.availableCreditsProps.draftsAt`
    );
    expect(formatFieldPath(TYPE_CREDIT.ACCEPTANCE, 'draweeAddress')).toBe(
      `typeCredits.${TYPE_CREDIT.ACCEPTANCE}.availableCreditsProps.draweeAddress`
    );
    expect(formatFieldPath(TYPE_CREDIT.NEGOTIABLE_CREDIT, 'drawee')).toBe(
      `typeCredits.${TYPE_CREDIT.NEGOTIABLE_CREDIT}.availableCreditsProps.drawee`
    );
    expect(formatFieldPath(TYPE_CREDIT.NEGOTIABLE_CREDIT, 'draftsAt')).toBe(
      `typeCredits.${TYPE_CREDIT.NEGOTIABLE_CREDIT}.availableCreditsProps.draftsAt`
    );
    expect(
      formatFieldPath(TYPE_CREDIT.NEGOTIABLE_CREDIT, 'draweeAddress')
    ).toBe(
      `typeCredits.${TYPE_CREDIT.NEGOTIABLE_CREDIT}.availableCreditsProps.draweeAddress`
    );
  });
});

describe('isTypeCreditsArrayField', () => {
  it('should return true for type credits array fields', () => {
    expect(
      isTypeCreditsArrayField(
        'typeCredits.DEFERRED_PAYMENT.availableCreditsProps.deferredPaymentDetails'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.ACCEPTANCE.availableCreditsProps.draftsAt'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.ACCEPTANCE.availableCreditsProps.drawee'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.ACCEPTANCE.availableCreditsProps.draweeAddress'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.ACCEPTANCE.availableCreditsProps.draweeLegalName'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.ACCEPTANCE.availableCreditsProps.draweeSWIFTBIC'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.NEGOTIABLE_CREDIT.availableCreditsProps.deferredPaymentDetails'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.NEGOTIABLE_CREDIT.availableCreditsProps.draftsAt'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.NEGOTIABLE_CREDIT.availableCreditsProps.drawee'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.NEGOTIABLE_CREDIT.availableCreditsProps.draweeAddress'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.NEGOTIABLE_CREDIT.availableCreditsProps.draweeLegalName'
      )
    ).toBeTruthy();
    expect(
      isTypeCreditsArrayField(
        'typeCredits.NEGOTIABLE_CREDIT.availableCreditsProps.draweeSWIFTBIC'
      )
    ).toBeTruthy();
  });

  it('should return true for type credit row', () => {
    expect(isTypeCreditsArrayField('typeCredits.SIGHT')).toBeTruthy();
    expect(
      isTypeCreditsArrayField('typeCredits.DEFERRED_PAYMENT')
    ).toBeTruthy();
    expect(isTypeCreditsArrayField('typeCredits.ACCEPTANCE')).toBeTruthy();
    expect(
      isTypeCreditsArrayField('typeCredits.NEGOTIABLE_CREDIT')
    ).toBeTruthy();
  });

  it('should return false for fields not in type credits array', () => {
    expect(isTypeCreditsArrayField('typeCreditsCondition')).toBeFalsy();
    expect(isTypeCreditsArrayField('typeCredit')).toBeFalsy();
  });
});
