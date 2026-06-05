import { nameParser } from './name.pipe';

describe('NameParser', () => {
  describe('init', () => {
    it('should correctly initialize the map and parties properties', () => {
      const membership: any = {
        self: {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        },
        others: [
          {
            party: 'CN=Jane Doe',
            membershipMetadata: {
              displayName: 'Jane Doe',
              role: 'BANK'
            }
          },
          {
            party: 'CN=Bob Smith',
            membershipMetadata: {
              displayName: 'Bob Smith',
              role: 'CUSTOMER'
            }
          }
        ]
      };

      nameParser.init(membership);

      expect(nameParser.map).toEqual({
        'CN=John Doe': {
          displayName: 'John Doe',
          isBank: false,
          isSelf: true
        },
        'CN=Jane Doe': {
          displayName: 'Jane Doe',
          isBank: true,
          isSelf: false
        },
        'CN=Bob Smith': {
          displayName: 'Bob Smith',
          isBank: false,
          isSelf: false
        }
      });
      expect(nameParser.parties).toEqual([
        {
          party: 'CN=Jane Doe',
          membershipMetadata: {
            displayName: 'Jane Doe',
            role: 'BANK'
          }
        },
        {
          party: 'CN=Bob Smith',
          membershipMetadata: {
            displayName: 'Bob Smith',
            role: 'CUSTOMER'
          }
        },
        {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        }
      ]);
    });
  });

  describe('getActiveMemberships', () => {
    it('should return the list of active memberships', () => {
      const membership: any = {
        self: {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        },
        others: [
          {
            party: 'CN=Jane Doe',
            membershipMetadata: {
              displayName: 'Jane Doe',
              role: 'BANK'
            }
          }
        ]
      };

      nameParser.init(membership);
      const activeMemberships = nameParser.getActiveMemberships();

      expect(activeMemberships).toEqual([
        {
          party: 'CN=Jane Doe',
          membershipMetadata: {
            displayName: 'Jane Doe',
            role: 'BANK'
          }
        },
        {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        }
      ]);
    });
  });

  describe('getActiveParties', () => {
    it('should return the map of active parties', () => {
      const membership: any = {
        self: {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        },
        others: [
          {
            party: 'CN=Jane Doe',
            membershipMetadata: {
              displayName: 'Jane Doe',
              role: 'BANK'
            }
          }
        ]
      };

      nameParser.init(membership);
      const activeParties = nameParser.getActiveParties();

      expect(activeParties).toEqual({
        'CN=Jane Doe': {
          displayName: 'Jane Doe',
          isBank: true,
          isSelf: false
        },
        'CN=John Doe': {
          displayName: 'John Doe',
          isBank: false,
          isSelf: true
        }
      });
    });
  });

  describe('beautify', () => {
    it('should return the display name of a valid member', () => {
      const membership: any = {
        self: {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        },
        others: [
          {
            party: 'CN=Jane Doe',
            membershipMetadata: {
              displayName: 'Jane Doe',
              role: 'BANK'
            }
          }
        ]
      };

      nameParser.init(membership);
      const displayName = nameParser.beautify('CN=Jane Doe');

      expect(displayName).toEqual('Jane Doe');
    });

    it('should return the same input if the member is invalid or not found', () => {
      const membership: any = {
        self: {
          party: 'CN=John Doe',
          membershipMetadata: {
            displayName: 'John Doe',
            role: 'CUSTOMER'
          }
        },
        others: [
          {
            party: 'CN=Jane Doe',
            membershipMetadata: {
              displayName: 'Jane Doe',
              role: 'BANK'
            }
          }
        ]
      };

      nameParser.init(membership);
      const result = nameParser.beautify('invalid');

      expect(result).toEqual('invalid');
    });
  });

  describe('isEqual', () => {
    it('should correctly compare two members', () => {
      const isEqual = nameParser.isEqual('CN=Jane Doe ', 'CN=Jane Doe ');

      expect(isEqual).toBeTruthy();
    });

    it('should return false if the members are not equal', () => {
      const isEqual = nameParser.isEqual('CN=Jane Doe', 'CN=Bob Smith');

      expect(isEqual).toBeFalsy();
    });
  });
});
