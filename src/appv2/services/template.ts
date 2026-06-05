import { BackendApiException, Template, TemplatePost } from 'src/types';
import { makeUrlBuilder } from 'src/appv2/utils/url';
import http from './http';

const templateURL = makeUrlBuilder`/templates${'type'}`;

export const getTemplates = <T>() =>
  http.get<Template<T>[]>(templateURL({ type: '/all' }));

export const getTemplate = <T>(id: string) =>
  http.get<Template<T>>(templateURL({ type: `/${id}` }));

export const createTemplate = <T>(data: TemplatePost<T>) =>
  http.post<Template<T>>(templateURL(), { data });

export const updateTemplate = <T>(id: string, data: TemplatePost<T>) =>
  http.put<Template<T>>(templateURL({ type: `/${id}` }), { data });

export const pinTemplate = (id: string) =>
  http.put<BackendApiException>(templateURL({ type: `/${id}/pin` }));

export const unpinTemplate = (id: string) =>
  http.put<BackendApiException>(templateURL({ type: `/${id}/unpin` }));

export const deleteTemplate = (id: string) =>
  http.delete<BackendApiException>(templateURL({ type: `/${id}` }));
