import makeUrlBuilder from 'src/appv2/utils/url';
import { SAMLInformation, SAMLStatus, SAMLMetadata } from 'src/types';
import { MimeType } from '../utils/file';
import http from './http';

export type UploadSAMLResponse = Pick<
  SAMLInformation,
  'idpCert' | 'idpEntityId' | 'singleSignOnServiceEndPoint'
>;

const samlURL = makeUrlBuilder`/saml/${'type'}`;

export const getSAMLStatus = () => {
  return http.get<SAMLStatus>(samlURL({ type: 'status' }));
};

export const disableSAML = () => {
  return http.post<void>(samlURL({ type: 'disable' }));
};

export const enableSAML = (data: SAMLInformation) => {
  return http.post<void>(samlURL({ type: 'enable' }), { data });
};

export const editSAML = (data: SAMLInformation) => {
  return http.post<void>(samlURL({ type: 'edit' }), { data });
};

export const uploadSAML = (data: string) => {
  return http.put<UploadSAMLResponse>(samlURL({ type: 'xml' }), {
    data,
    headers: { 'content-type': MimeType.Text }
  });
};

export const approveSAMLRequest = () => {
  return http.put<void>(samlURL({ type: 'approve' }));
};

export const rejectSAMLRequest = () => {
  return http.put<void>(samlURL({ type: 'reject' }));
};

export const getSAMLMetadata = () => {
  return http.get<SAMLMetadata>(samlURL({ type: 'export-meta' }));
};

export function editSAMLMetadata(data: SAMLMetadata) {
  return http.post<void>(samlURL({ type: 'export-meta' }), { data });
}

export function generateSAMLMetadataXML() {
  return http.get<string>(samlURL({ type: 'export-meta/xml' }));
}
