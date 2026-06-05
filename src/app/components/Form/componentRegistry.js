import React from 'react';

const NullComponent = () => <div />;

export const createComponentRegistryWith = registry => ({
  getComponent: key => registry[key] || NullComponent
});
