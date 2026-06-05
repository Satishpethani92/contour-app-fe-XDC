import { makeUrlBuilder } from '../url';

describe('urlBuilder', () => {
  test('no keys & no params', () => {
    const urlBuilder = makeUrlBuilder`/api/v1`;
    expect(urlBuilder()).toStrictEqual('/api/v1');
  });

  test('no keys & has params', () => {
    const urlBuilder = makeUrlBuilder`/api/v1`;
    expect(urlBuilder({ a: '1', b: '2' })).toStrictEqual('/api/v1');
  });

  test('has keys & no params', () => {
    const urlBuilder = makeUrlBuilder`/api/v${'a'}/${'b'}`;
    expect(urlBuilder()).toStrictEqual('/api/v');
  });

  test('has keys & has params', () => {
    const urlBuilder = makeUrlBuilder`/api/v${'a'}/${'b'}`;
    expect(urlBuilder({ a: 1, b: 2 })).toStrictEqual('/api/v1/2');
  });

  test('has keys & has missing params', () => {
    const urlBuilder = makeUrlBuilder`/api/v${'a'}/${'b'}`;
    expect(urlBuilder({ b: 2 })).toStrictEqual('/api/v/2');
  });
});
