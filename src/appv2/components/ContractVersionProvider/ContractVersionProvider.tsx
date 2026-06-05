import React, {
  createContext,
  useContext,
  ComponentType,
  PropsWithChildren
} from 'react';

export const ContractVersionContext = createContext<string | null | undefined>(
  null
);

export type ContractVersionProviderProps = PropsWithChildren<{
  version?: string;
}>;

export function ContractVersionProvider({
  children,
  version
}: ContractVersionProviderProps) {
  return (
    <ContractVersionContext.Provider value={version ?? ''}>
      {children}
    </ContractVersionContext.Provider>
  );
}

export function useContractVersion() {
  return useContext(ContractVersionContext);
}

export function withContractVersion<P extends { contractVersion?: string }>(
  BaseComponent: ComponentType<P>
) {
  return (props: P) => {
    const contractVersion = useContractVersion();
    return <BaseComponent contractVersion={contractVersion} {...props} />;
  };
}
