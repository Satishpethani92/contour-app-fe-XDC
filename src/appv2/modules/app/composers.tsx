import React, { FC, Component, ReactNode } from 'react';
import { useBNOCacheAlert } from './hooks';

export type PropsWithBNOCacheAlert<T = Record<string, unknown>> = {
  bnoCacheExpired: boolean;
  bnoAlertMessage: string | null;
  onDismissBnoAlert: () => void;
} & T;

export const withBNOCacheAlert: <P, S>(
  BaseComponent: (new () => Component<PropsWithBNOCacheAlert<P>, S>) | FC<P>
) => (props: P) => ReactNode = BaseComponent => props => {
  const [bnoCacheExpired, bnoAlertMessage, onDismissBnoAlert] =
    useBNOCacheAlert();
  return (
    <BaseComponent
      bnoCacheExpired={bnoCacheExpired}
      bnoAlertMessage={bnoAlertMessage}
      onDismissBnoAlert={onDismissBnoAlert}
      {...props}
    />
  );
};
