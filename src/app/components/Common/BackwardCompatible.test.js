import React from 'react';

import TestUtils from '../../utils/TestUtils';

import BackwardCompatible, {
  getVersionsFromMap,
  sortVersions
} from './BackwardCompatible';

const mockCordaVersionMap = new Map();
mockCordaVersionMap.set('Comprehensive Fabric', {
  cordappVersion: '5.0.0',
  x500name: 'Comprehensive Fabric'
});
mockCordaVersionMap.set('Asian Development Bank', {
  cordappVersion: '4.0.0',
  x500name: 'Asian Development Bank'
});
mockCordaVersionMap.set('Mid-Atlantic Bank', {
  cordappVersion: '3.0.0',
  x500name: 'Mid-Atlantic Bank'
});

describe('function getVersionsFromMap', () => {
  it('should get versions', () => {
    const parties = [
      'Comprehensive Fabric',
      'Asian Development Bank',
      'Mid-Atlantic Bank'
    ];
    expect(getVersionsFromMap(parties, mockCordaVersionMap)).toEqual([
      '5.0.0',
      '5.0.0',
      '5.0.0'
    ]);
  });
});

describe('function sortVersions', () => {
  it('should sort versions in ascending order', () => {
    expect(sortVersions(['5.0.1', '4.1.2', ' 4.1.3', '1.0.0'])).toEqual([
      '1.0.0',
      '4.1.2',
      ' 4.1.3',
      '5.0.1'
    ]);
    expect(
      sortVersions(['5.0.1', '4.1.2', ' 4.1.0', '1.0.0', '1.1.1'])
    ).toEqual(['1.0.0', '1.1.1', ' 4.1.0', '4.1.2', '5.0.1']);
  });
});

describe('BackwardCompatible', () => {
  fit('should call children with smallest version', () => {
    const el = TestUtils.renderWithWrapper({
      identity: {
        cordaVersions: [
          {
            x500name: 'Comprehensive Fabric',
            cordappVersion: '5.0.0'
          },
          {
            x500name: 'Mid-Atlantic Bank',
            cordappVersion: '3.0.0'
          }
        ]
      }
    })(
      <BackwardCompatible
        parties={['Comprehensive Fabric', 'Mid-Atlantic Bank']}
      >
        {value => value}
      </BackwardCompatible>
    );
    expect(el.getByText('3.0.0')).toBeTruthy();
  });
});
