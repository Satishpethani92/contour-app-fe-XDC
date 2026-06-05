import { Values } from './helpers';

export const SAMLAction = {
  APPROVE: 'APPROVE', // checker approves
  REJECT: 'REJECT', // checker rejects
  ENABLE: 'ENABLE', // maker requests to enable
  DISABLE: 'DISABLE', // maker requests to disable
  EDIT: 'EDIT', // maker requests to edit
  GET: 'GET'
} as const;

export type SAMLActionType = Values<typeof SAMLAction>;

export type SAMLAttributeMapping = {
  username: string;
  email: string;
  userRole: string;
  displayName: string;
};

export type SAMLInformation = {
  attributeMapping: SAMLAttributeMapping;
  authRequestSigned: boolean;
  idpEntityId: string;
  wantAssertionSigned: boolean;
  singleSignOnServiceEndPoint: string;
  idpCert: string;
};

export type SAMLStatus = {
  action: SAMLActionType;
  checkedAt: number;
  checkedBy: string;
  createdBy: string;
  creationTime: number;
  enabled: boolean;
  existing: SAMLInformation | null;
  proposed: SAMLInformation | null;
};

export type SAMLMetadata = {
  aliasName: string;
  deploymentDomain: string;
  keyPassword: string;
  keystorePassword: string;
  keystorePath: string;
};
