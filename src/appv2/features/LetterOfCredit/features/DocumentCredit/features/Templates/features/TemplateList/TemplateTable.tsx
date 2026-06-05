import React from 'react';
import { generatePath } from 'react-router-dom';
import { DataTable, Text } from '@contour/ui-templates/components';
import useQuery from 'src/appv2/hooks/useQuery';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import AnchorLink from 'src/appv2/components/AnchorLink';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import NoValue from 'src/appv2/components/NoValue';
import { Template } from 'src/types';
import { routes } from '../../../../routes';
import { useAppI18nContext } from '../../../../i18n';
import { DocumentCreditForm } from '../../../../redux';
import DeleteTemplateModal from './DeleteTemplateModal';

type TTemplateTable = {
  data: Template<DocumentCreditForm>[];
};

const TemplateTable = ({ data }: TTemplateTable) => {
  const t = useAppI18nContext();
  const [typeQuery] = useQuery('type');
  const [bnoIsUnreachable] = useBNOCacheAlert();

  return (
    <DataTable
      data={data}
      columns={[
        {
          property: 'title',
          header: t('template:column', { context: 'name' }),
          sortable: false,
          render: ({ title, id }) =>
            !bnoIsUnreachable ? (
              <AnchorLink
                underline
                to={{
                  pathname: generatePath(routes.DocumentCreditCreate),
                  search: `?template=${id}&type=${typeQuery}`
                }}
              >
                {title}
              </AnchorLink>
            ) : (
              <Text wordBreak="break-word">{title}</Text>
            )
        },
        {
          property: 'createdBy',
          header: t('template:column', { context: 'createdBy' }),
          sortable: false,
          render: ({ createdBy }) =>
            createdBy ? (
              <Text wordBreak="break-word">{createdBy}</Text>
            ) : (
              <NoValue />
            )
        },
        {
          property: 'createdAt',
          header: t('template:column', { context: 'createdAt' }),
          sortable: false,
          render: ({ createdAt }) =>
            createdAt ? (
              formatDateTime(createdAt, DateTimeFormat.LongDateShortTime)
            ) : (
              <NoValue />
            )
        },
        {
          property: 'updatedBy',
          header: t('template:column', { context: 'updatedBy' }),
          sortable: false,
          render: ({ updatedBy }) =>
            updatedBy ? (
              <Text wordBreak="break-word">{updatedBy}</Text>
            ) : (
              <NoValue />
            )
        },
        {
          property: 'updatedAt',
          header: t('template:column', { context: 'updatedAt' }),
          sortable: false,
          render: ({ updatedAt }) =>
            updatedAt ? (
              formatDateTime(updatedAt, DateTimeFormat.LongDateShortTime)
            ) : (
              <NoValue />
            )
        },
        {
          property: '',
          header: '',
          render: template =>
            !bnoIsUnreachable ? (
              <DeleteTemplateModal template={template} />
            ) : null
        }
      ]}
      sort={{
        property: 'starred',
        direction: 'desc'
      }}
    />
  );
};

export default TemplateTable;
