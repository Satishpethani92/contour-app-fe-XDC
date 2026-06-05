import { SiteSettings, SiteCustomization, PublicVersion } from 'src/types';
import http from './http';

export const getSiteSettings = () =>
  http.get<SiteSettings>('/public/siteSetting').then(settings => ({
    ...settings,
    cordappContractVersion: settings.cordappContractVersion.substring(
      0,
      settings.cordappContractVersion.indexOf('-')
    ),
    cordappVersion: settings.cordappVersion.substring(
      0,
      settings.cordappVersion.indexOf('-') > -1
        ? settings.cordappVersion.indexOf('-')
        : settings.cordappVersion.lastIndexOf('.')
    )
  }));

export const getPublicVersions = () =>
  http.get<PublicVersion[]>('/public/version');

export const getSiteCustomization = () =>
  http.get<SiteCustomization>('/setting/style');

export const setSiteCustomization = (data: SiteCustomization) =>
  http.post<void>('/setting/style', { data });

/** @todo Node admin customization. not yet supported in-app */
export const setNodeAdminCustomization = (data: SiteCustomization) =>
  http.post<void>('/admin/customStyle', { data });
