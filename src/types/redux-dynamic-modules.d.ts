declare module 'redux-dynamic-modules' {
  import * as React from 'react';
  // eslint-disable-next-line import/no-extraneous-dependencies
  import { Store } from 'redux';

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  export interface IModule<State = any> {
    id: string;
    reducerMap?: any;
    middlewares?: any[];
    initialActions?: any[];
    finalActions?: any[];
    retained?: boolean;
  }
  export interface IDynamicModuleLoaderProps {
    modules: IModule[];
    children?: React.ReactNode;
  }

  export class DynamicModuleLoader extends React.Component<IDynamicModuleLoaderProps> {}

  export interface IModuleStoreConfig {
    initialState?: any;
    extensions?: Array<{ middleware: any[] }>;
  }

  export function createStore<State = any>(
    config: IModuleStoreConfig,
    ...modules: IModule[]
  ): IModuleStore<State>;

  export interface IModuleStore<State = any> extends Store<State> {
    addModule: (module: IModule<State>) => void;
    removeModule: (moduleId: string) => void;
    dispose: () => void;
  }

  export interface IModuleTupleMap {
    [key: string]: IModule;
  }
}