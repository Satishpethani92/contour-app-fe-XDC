declare module 'react-inlinesvg' {
  import * as React from 'react';

  export interface ReactSVGProps {
    src: string;
    className?: string;
    style?: React.CSSProperties;
    title?: string;
    uniquifyIDs?: boolean;
    uniqueHash?: string;
    baseURL?: string;
    loader?: React.ReactNode;
    onError?: (error: Error) => void;
    onLoad?: (src: string, isCached: boolean) => void;
    preProcessor?: (code: string) => string;
    wrapper?: React.ComponentType;
    children?: React.ReactNode;
  }

  export default class ReactSVG extends React.Component<ReactSVGProps> {}
}
