import React, { useMemo } from 'react';
import { OneTable, OneTableColumn } from '@contour/ui-templates';
import Panel from 'src/appv2/components/Panel';
import { OverviewTableUI } from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';

export type OverviewTableList = OverviewTableUI & {
  name: string;
  subname?: string;
};

type InternalTableColumn = Pick<OneTableColumn<OverviewTableList>, 'cellProps'>;

export type ExternalTableColumn = Omit<
  OneTableColumn<OverviewTableList>,
  'cellProps'
>;

type OverviewTableProps = {
  list: OverviewTableList[];
  columns: ExternalTableColumn[];
};

const OverviewTable = ({ list, columns }: OverviewTableProps) => {
  const internalColumns: InternalTableColumn[] = useMemo(() => {
    let columnProps: InternalTableColumn[] = [
      {
        cellProps: {
          size: '30%'
        }
      },
      {
        cellProps: {
          size: '25%'
        }
      },
      {
        cellProps: {
          size: columns.length === 3 ? '45%' : '25%'
        }
      }
    ];

    if (columns.length === 4) {
      columnProps = [
        ...columnProps,
        {
          cellProps: {
            plain: true,
            style: {
              textAlign: 'right'
            }
          }
        }
      ];
    }
    return columnProps;
  }, [columns.length]);

  // Forcing the component to render number of columns based on internal column config.
  const mergedColumns = internalColumns.map((column, index) => ({
    ...column,
    ...columns[index]
  }));

  const sortedData = [...list].sort((item1, item2) => {
    if (item1.isOriginal && !item2.isOriginal) {
      return 1; // item1 isOriginal, so it should be placed after item2
    } else if (!item1.isOriginal && item2.isOriginal) {
      return -1; // item2 isOriginal, so it should be placed before item1
    } else if (item1.proposalDate && item2.proposalDate) {
      return item2.proposalDate - item1.proposalDate; // sort by proposalDate
    } else {
      return 0; // no proposalDate for either item, maintain the order
    }
  });

  return sortedData.length ? (
    <Panel>
      <OneTable columns={mergedColumns} data={sortedData} />
    </Panel>
  ) : null;
};

export default OverviewTable;
