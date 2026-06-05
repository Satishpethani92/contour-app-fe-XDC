import React from 'react';
import { generatePath, useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useQuery from 'src/appv2/hooks/useQuery';
import { DataTable, Text } from '@contour/ui-templates/components';
import Currency from 'src/appv2/components/Currency';
import { useAppI18nContext } from '../../../../i18n';
import { routes } from '../../../../routes';
import { selectAllTransactions } from './redux';

const TransactionsTable = () => {
  const t = useAppI18nContext();
  const history = useHistory();
  const [typeQuery] = useQuery('type');
  const allRecentDcs = useSelector(selectAllTransactions);

  return (
    <DataTable
      data={allRecentDcs}
      onClickRow={row =>
        history.push({
          pathname: generatePath(routes.DocumentCreditCreate),
          search: `?linear=${row.datum.id}&type=${typeQuery}`
        })
      }
      columns={[
        {
          property: '',
          header: t('referenceNumber'),
          sortable: false,
          render: dc => {
            return (
              <>
                <Text>{dc.issuedLCRef}</Text>
                <Text color="azureBlue">{dc.id?.split('-')?.[0]}</Text>
              </>
            );
          }
        },
        {
          property: 'beneficiary',
          header: t('beneficiary'),
          sortable: false
        },
        {
          property: 'issuingBank',
          header: t('issuingBank'),
          sortable: false
        },
        {
          property: 'amount',
          header: t('amount'),
          sortable: false,
          render: dc => <Currency value={dc.amount} />
        },
        {
          property: 'date',
          header: t('createdAt'),
          sortable: false
        }
      ]}
    />
  );
};

export default TransactionsTable;
