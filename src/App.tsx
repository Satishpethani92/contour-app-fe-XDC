import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { DefaultTheme } from 'styled-components';
import { OneContour } from '@contour/ui-templates';
import { ToastBox } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import AppRoutes from 'src/appv2/routes/AppRoutes';
import {
  startApp,
  useAppInitialize,
  appCustomizationSelector,
  appSettingsSelector,
  setPublicVersions
} from 'src/appv2/modules/app';
import { fetchCurrentUser } from 'src/appv2/modules/user';
import 'src/app/i18n';
import { customService } from 'src/app/services';
import 'src/style/index.scss';
import { useHistory } from 'react-router-dom';
import { routes } from './appv2/features/Error';
import { ExceptionMessage } from './types';
import PublicVersionSection from './appv2/components/PublicVersions/PublicVersions';

/**
 * @todo for legacy customService compatibility only
 * */
const useBackwardsCompatCustomization = () => {
  const customization = useSelector(appCustomizationSelector);
  const settings = useSelector(appSettingsSelector);
  useEffect(() => {
    customService.init({
      ...settings,
      ...customization
    });
  }, [customization, settings]);
};

const useAppTheme = () => {
  const appCustomization = useSelector(appCustomizationSelector);
  return useMemo(
    () =>
      ({
        global: {
          colors: {
            brand: appCustomization?.primaryColor
          }
        },
        button: {
          hover: {
            default: {
              background: 'fogGrey'
            }
          },
          default: {
            border: { width: '1px' }
          }
        },
        /** @todo for legacy customService compatibility only */
        primary_color: appCustomization.primaryColor,
        secondary_color: appCustomization.secondaryColor
      } as DefaultTheme),
    [appCustomization]
  );
};

const App = () => {
  const [startDispatch] = useAppDispatch();
  const [userDispatch] = useAppDispatch();
  const [versionDispatch] = useAppDispatch();
  const { replace } = useHistory();
  const [initializeWholeApp] = useAppInitialize();
  const appTheme = useAppTheme();
  useEffect(() => {
    startDispatch(startApp());
    versionDispatch(setPublicVersions());
    userDispatch(fetchCurrentUser())
      .then(() => {
        initializeWholeApp({});
      })
      .catch(error => {
        if (error.message === ExceptionMessage.nodeAdminMissingPermission) {
          replace(routes.NoAccess);
        }
      });

    /** @todo provides to prevent global styles affect appv2, remove once fully migrated. */
    const className = 'contour-guard';
    document.body.className = [
      ...document.body.className.split(' '),
      className
    ].join(' ');

    return () => {
      document.body.className = document.body.className
        .split(' ')
        .filter(name => name !== className)
        .join(' ');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** @todo for legacy customService compatibility only */
  useBackwardsCompatCustomization();
  return (
    <OneContour theme={appTheme} {...({ children: undefined } as any)}>
      <ToastBox />
      <AppRoutes />
      <PublicVersionSection />
    </OneContour>
  );
};

export default App;
