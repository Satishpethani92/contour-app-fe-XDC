import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { generatePath, useHistory } from 'react-router-dom';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import {
  Box,
  BreadCrumbItemProps,
  Button,
  Grid,
  Text
} from '@contour/ui-templates/components';
import { Add } from '@contour/ui-templates/icons';
import { OneFiltersSearch, OneLoader } from '@contour/ui-templates';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import useQuery from 'src/appv2/hooks/useQuery';
import { PanelWithTitle } from 'src/appv2/components/Panel';
import MainDashboardLayout from 'src/appv2/layouts/MainDashboardLayout';
import { MainRoutes } from 'src/appv2/routes';
import { useAppDispatch } from 'src/store';
import { Template } from 'src/types';
import { routes as r } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/routes/config';
import { AppI18nProvider, useAppI18nContext } from '../../../../i18n';
import { DocumentCreditForm } from '../../../../redux';
import TemplateTable from './TemplateTable';
import {
  TemplatesModules,
  fetchTemplates,
  IDENTIFIER,
  selectAllTemplateStates
} from './redux';
import { translations } from './i18n';

const TemplateList = () => {
  const [searchedKeyword, setSearchedKeyword] = useState<string>('');
  const t = useAppI18nContext();
  const history = useHistory();
  const [typeQuery] = useQuery('type');
  const templateList = useSelector(selectAllTemplateStates);
  const [dispatch, pending] = useAppDispatch();
  const [bnoIsUnreachable] = useBNOCacheAlert();

  useEffect(() => {
    dispatch(fetchTemplates());
  }, [dispatch]);

  const breadcrumbs: BreadCrumbItemProps[] = [
    {
      label: t('importDC'),
      onClick: () => {
        history.push(generatePath(MainRoutes.LC_LISTS));
      }
    },
    {
      label: t('templates')
    }
  ];

  const filteredTemplates: Template<DocumentCreditForm>[] = useMemo(() => {
    if (searchedKeyword) {
      return templateList.filter(template =>
        template.title.toLowerCase().includes(searchedKeyword.toLowerCase())
      );
    }
    return templateList;
  }, [templateList, searchedKeyword]);

  return (
    <MainDashboardLayout
      title={{
        left: t('templates'),
        right: (
          <Button
            primary
            label={t('template', { context: 'create' })}
            icon={<Add />}
            disabled={bnoIsUnreachable}
            onClick={() =>
              history.push({
                pathname: generatePath(r.DocumentCreditCreate),
                search: `?type=${typeQuery}`
              })
            }
          />
        )
      }}
      crumbs={breadcrumbs}
    >
      {{
        content: (
          <PanelWithTitle>
            <Box
              align="center"
              border={{ side: 'bottom' }}
              direction="row"
              justify="between"
              pad="small"
            >
              <Grid
                align="center"
                columns={['360px', 'max-content']}
                gap="small"
              >
                {templateList.length !== 0 && (
                  <OneFiltersSearch
                    type="TextInput"
                    inputProps={{
                      placeholder: t('template', { context: 'search' }),
                      value: searchedKeyword,
                      onChange: setSearchedKeyword
                    }}
                  />
                )}
              </Grid>
              <>
                {t('template', {
                  context: 'items',
                  templateNumber: filteredTemplates.length
                })}
              </>
            </Box>
            <OneLoader
              full
              loading={pending}
              fallback={() =>
                templateList.length === 0 && (
                  <Text
                    color="dark-3"
                    margin={{ vertical: 'small' }}
                    textAlign="center"
                  >
                    {t('noTemplates')}
                  </Text>
                )
              }
            >
              <TemplateTable data={filteredTemplates} />
            </OneLoader>
          </PanelWithTitle>
        )
      }}
    </MainDashboardLayout>
  );
};

export default () => (
  <DynamicModuleLoader modules={[TemplatesModules]}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <TemplateList />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
