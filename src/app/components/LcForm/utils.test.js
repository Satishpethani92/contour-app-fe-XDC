import { TYPE_CREDIT } from './sections/AvailableBySection/constants';
import { guessAvailableBy } from './utils';

describe('guessAvailableBy', () => {
  it('should return availableBy correctly', () => {
    expect(
      guessAvailableBy(null, null, 'deferredPaymentDetails', null, null, null)
    ).toBe(null);
    expect(
      guessAvailableBy(null, null, null, 'draftsAt', 'drawee', 'draweeAddress')
    ).toBe(null);
    expect(
      guessAvailableBy(
        TYPE_CREDIT.NEGOTIABLE_CREDIT,
        TYPE_CREDIT.DEFERRED_PAYMENT,
        null,
        null,
        null,
        null
      )
    ).toBe(TYPE_CREDIT.DEFERRED_PAYMENT);
    expect(
      guessAvailableBy(
        TYPE_CREDIT.NEGOTIABLE_CREDIT,
        null,
        null,
        null,
        null,
        null
      )
    ).toBe(TYPE_CREDIT.DEFERRED_PAYMENT);
    expect(
      guessAvailableBy(
        TYPE_CREDIT.NEGOTIABLE_CREDIT,
        null,
        'deferredPaymentDetails',
        null,
        null,
        null
      )
    ).toBe(TYPE_CREDIT.DEFERRED_PAYMENT);
    expect(
      guessAvailableBy(
        TYPE_CREDIT.NEGOTIABLE_CREDIT,
        null,
        null,
        'draftsAt',
        null,
        null
      )
    ).toBe(TYPE_CREDIT.ACCEPTANCE);
    expect(
      guessAvailableBy(
        TYPE_CREDIT.ACCEPTANCE,
        null,
        null,
        'draftsAt',
        null,
        null
      )
    ).toBe(TYPE_CREDIT.ACCEPTANCE);
    expect(
      guessAvailableBy(TYPE_CREDIT.SIGHT, null, null, 'draftsAt', null, null)
    ).toBe(null);
  });
});
