import {
  DocumentCreditFormIdentity,
  DocumentCreditFormParties
} from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/redux';
import {
  partiesToX500,
  partiesToUIStrings,
  mapVersionCompatibility,
  CompatibilityResult
} from './transform';

describe('partiesToX500', () => {
  const createIdentity = (x500: string): DocumentCreditFormIdentity => {
    return {
      x500,
      name: 'John Doe',
      legalName: 'John Doe Legal',
      address: '123 Main St',
      lei: null,
      swiftbic: null,
      isChild: false
    };
  };

  it('returns an array of x500 values when all parties have x500 values', () => {
    const formParty: DocumentCreditFormParties = {
      applicant: createIdentity('x500_1'),
      beneficiary: createIdentity('x500_2'),
      issuingBank: createIdentity('x500_3'),
      advisingBank: createIdentity('x500_4'),
      availableWithBank: createIdentity('x500_5'),
      confirmingBank: createIdentity('x500_6'),
      prevConfirmingBank: createIdentity('x500_7'),
      acceptanceDraweeBank: createIdentity('x500_8'),
      negotiationDraweeBank: createIdentity('x500_9'),
      mixedPaymentDraweeBank: createIdentity('x500_10')
    };

    const result = partiesToX500(formParty);

    expect(result).toEqual([
      'x500_1',
      'x500_2',
      'x500_3',
      'x500_4',
      'x500_5',
      'x500_6',
      'x500_7',
      'x500_8',
      'x500_9',
      'x500_10'
    ]);
  });

  it('returns an array of x500 values when some parties have null x500 values', () => {
    const formParty: DocumentCreditFormParties = {
      applicant: createIdentity('x500_1'),
      beneficiary: null,
      issuingBank: createIdentity('x500_3'),
      advisingBank: null,
      availableWithBank: createIdentity('x500_5'),
      confirmingBank: null,
      prevConfirmingBank: createIdentity('x500_7'),
      acceptanceDraweeBank: null,
      negotiationDraweeBank: createIdentity('x500_9'),
      mixedPaymentDraweeBank: null
    };

    const result = partiesToX500(formParty);

    expect(result).toEqual([
      'x500_1',
      undefined,
      'x500_3',
      undefined,
      'x500_5',
      undefined,
      'x500_7',
      undefined,
      'x500_9',
      undefined
    ]);
  });

  it('returns an empty array when all parties have null x500 values', () => {
    const formParty: DocumentCreditFormParties = {
      applicant: null,
      beneficiary: null,
      issuingBank: null,
      advisingBank: null,
      availableWithBank: null,
      confirmingBank: null,
      prevConfirmingBank: null,
      acceptanceDraweeBank: null,
      negotiationDraweeBank: null,
      mixedPaymentDraweeBank: null
    };

    const result = partiesToX500(formParty);

    expect(result).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined
    ]);
  });
});

describe('partiesToUIStrings', () => {
  const tFunc = ((k: string) => k.split('.').pop()) as any;

  it('should return an empty array if no party X.500 values are provided', () => {
    const partyX500s: string[] = [];
    const formParties = {
      advisingBank: {
        x500: '1234567890'
      },
      beneficiary: {
        x500: '9876543210'
      }
    } as DocumentCreditFormParties;

    const expected: string[] = [];
    const actual = partiesToUIStrings(tFunc, partyX500s, formParties);

    expect(actual).toEqual(expected);
  });

  it('should not include parties that are not found', () => {
    const partyX500s = ['1234567890', 'someotherx500'];
    const formParties = {
      advisingBank: {
        x500: '1234567890'
      }
    } as DocumentCreditFormParties;

    const expected = ['advisingBank'];
    const actual = partiesToUIStrings(tFunc, partyX500s, formParties);

    expect(actual).toEqual(expected);
  });

  it('should return an array of translated roles for the parties with matching X.500 values', () => {
    const partyX500s = ['1234567890', '9876543210'];
    const formParties = {
      advisingBank: {
        x500: '1234567890'
      },
      beneficiary: {
        x500: '9876543210'
      }
    } as DocumentCreditFormParties;

    const expected = ['advisingBank', 'beneficiary'];
    const actual = partiesToUIStrings(tFunc, partyX500s, formParties);

    expect(actual).toEqual(expected);
  });

  it('should return an array of different translated roles when same party is in multiple roles', () => {
    const partyX500s = ['1234567890', '1234567890'];
    const formParties = {
      advisingBank: {
        x500: '1234567890'
      },
      beneficiary: {
        x500: '1234567890'
      }
    } as DocumentCreditFormParties;

    const expected = ['advisingBank', 'beneficiary'];
    const actual = partiesToUIStrings(tFunc, partyX500s, formParties);

    expect(actual).toEqual(expected);
  });

  it('should return an array of translated only for requested parties', () => {
    const partyX500s = ['9876543210', '1234567890'];
    const formParties = {
      advisingBank: {
        x500: '1234567890'
      },
      issuingBank: {
        x500: '3476543210'
      },
      beneficiary: {
        x500: '9876543210'
      }
    } as DocumentCreditFormParties;

    const expected = ['advisingBank', 'beneficiary'];
    const actual = partiesToUIStrings(tFunc, partyX500s, formParties);

    expect(actual).toEqual(expected);
  });
});

describe('mapVersionCompatibility', () => {
  it('should return an empty array if no x500 names are provided', () => {
    const x500Names: string[] = [];
    const cordaVersionMap = new Map();
    const referenceVersion = '1.0.0';

    const results = mapVersionCompatibility(
      x500Names,
      cordaVersionMap,
      referenceVersion
    );

    expect(results).toEqual([]);
  });

  it('should return an array with one entry if one x500 name is provided', () => {
    const x500Names = ['foo.bar.com'];
    const cordaVersionMap = new Map();
    cordaVersionMap.set('foo.bar.com', { cordappVersion: '1.0.0' });
    const referenceVersion = '1.0.0';

    const results = mapVersionCompatibility(
      x500Names,
      cordaVersionMap,
      referenceVersion
    );

    expect(results).toEqual([
      {
        x500: 'foo.bar.com',
        partyVersion: '1.0.0',
        compatible: 0
      }
    ]);
  });

  it('should return an array with two entries if two x500 names are provided', () => {
    const x500Names = ['foo.bar.com', 'baz.qux.com'];
    const cordaVersionMap = new Map();
    cordaVersionMap.set('foo.bar.com', { cordappVersion: '1.0.0' });
    cordaVersionMap.set('baz.qux.com', { cordappVersion: '2.0.0' });
    const referenceVersion = '1.0.0';

    const results = mapVersionCompatibility(
      x500Names,
      cordaVersionMap,
      referenceVersion
    );

    expect(results).toEqual([
      {
        x500: 'foo.bar.com',
        partyVersion: '1.0.0',
        compatible: CompatibilityResult.Same
      },
      {
        x500: 'baz.qux.com',
        partyVersion: '2.0.0',
        compatible: CompatibilityResult.Higher
      }
    ]);
  });
});
