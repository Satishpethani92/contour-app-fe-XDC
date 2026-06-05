import { IDENTITY_IDENTIFIER, IdentitySliceState } from './common';
import {
  identityListSelector,
  identityMapSelector,
  identityStateSelector,
  banksIdentitySelector,
  corporatesIdentitySelector,
  currentIdentitySelector,
  identityVersionMapSelector,
  identityVersionsSelector
} from './selector';

const testState: Partial<IdentitySliceState> = {
  [IDENTITY_IDENTIFIER]: {
    currentIdentity: { party: 'Id1' },
    corporates: [{ party: 'Corp A' }, { party: 'Corp B' }],
    banks: [{ party: 'Bank A' }],
    cordaVersions: [
      { x500name: 'Version 1', cordappVersion: '1.0' },
      { x500name: 'Version 2', cordappVersion: '2.0' }
    ],
    switcheableIdentityList: [{ party: 'Id1' }],
    currentIdentityAllUsers: [{ id: 'Id1', email: 'Id1@example.com' }]
  }
} as IdentitySliceState;

describe('selector', () => {
  it('should flatten all identities into a map', () => {
    const mockState = {
      [IDENTITY_IDENTIFIER]: {
        currentIdentity: { party: 'currentId' },
        corporates: [{ party: 'corpa' }, { party: 'corpb' }],
        banks: [{ party: 'banka' }]
      }
    } as IdentitySliceState;

    const result = identityMapSelector(mockState);

    expect(result.get('currentId')).toEqual(mockState.identity.currentIdentity);

    expect(result.get('corpa')).toEqual(mockState.identity.corporates[0]);
  });

  it('should select identity state', () => {
    const result = identityStateSelector(testState as IdentitySliceState);
    expect(result).toEqual(testState[IDENTITY_IDENTIFIER]);
  });

  it('should select current identity', () => {
    const result = currentIdentitySelector(testState as IdentitySliceState);
    expect(result).toEqual({ party: 'Id1' });
  });

  it('should select corporate identities', () => {
    const result = corporatesIdentitySelector(testState as IdentitySliceState);
    expect(result).toEqual([{ party: 'Corp A' }, { party: 'Corp B' }]);
  });

  it('should select bank identities', () => {
    const result = banksIdentitySelector(testState as IdentitySliceState);
    expect(result).toEqual([{ party: 'Bank A' }]);
  });

  it('should select identity versions', () => {
    const result = identityVersionsSelector(testState as IdentitySliceState);
    expect(result).toEqual([
      { x500name: 'Version 1', cordappVersion: '1.0' },
      { x500name: 'Version 2', cordappVersion: '2.0' }
    ]);
  });

  it('should create identity version map', () => {
    const result = identityVersionMapSelector(testState as IdentitySliceState);
    expect(result).toEqual(
      new Map([
        ['Version 1', { x500name: 'Version 1', cordappVersion: '1.0' }],
        ['Version 2', { x500name: 'Version 2', cordappVersion: '2.0' }]
      ])
    );
  });

  it('should create identity map', () => {
    const result = identityMapSelector(testState as IdentitySliceState);
    expect(result).toEqual(
      new Map([
        ['Id1', { party: 'Id1' }],
        ['Corp A', { party: 'Corp A' }],
        ['Corp B', { party: 'Corp B' }],
        ['Bank A', { party: 'Bank A' }]
      ])
    );
  });

  it('should flatten all identities into an array', () => {
    const mockState = {
      identity: {
        currentIdentity: { party: 'currentId' },
        corporates: [{ party: 'corpa' }, { party: 'corpb' }],
        banks: [{ party: 'banka' }]
      }
    };

    const result = identityListSelector(mockState as IdentitySliceState);

    expect(result).toEqual([
      mockState.identity.currentIdentity,
      ...mockState.identity.corporates,
      ...mockState.identity.banks
    ]);
  });
});
