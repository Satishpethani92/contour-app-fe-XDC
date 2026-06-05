import { validateEmail, fetchCurrency } from '../common';

describe('Common Utils', () => {
  it('should return false if emailid is not valid', () => {
    expect(validateEmail('contouruser.com')).toBeFalsy();
  });
  it('should return true if emailid is valid', () => {
    expect(validateEmail('user@contour.com.com')).toBeTruthy();
  });

  it('should return the currency', () => {
    expect(fetchCurrency('10000 USD')).toBe('USD');
    expect(fetchCurrency(' 10000  USD ')).toBe('USD');
    expect(fetchCurrency('1,000.00 USD ')).toBe('USD');
    expect(fetchCurrency(' 1,000,000,00  USD ')).toBe('USD');
  });
  it('should return the input passed if the `amout currency` format is not as expected', () => {
    expect(fetchCurrency('SOMETHINGUSD')).toBe('SOMETHINGUSD');
  });
});
