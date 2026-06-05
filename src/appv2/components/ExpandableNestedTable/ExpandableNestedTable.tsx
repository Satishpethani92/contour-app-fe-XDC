import React from 'react';
import { OneTableColumn } from '@contour/ui-templates';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  Text
} from '@contour/ui-templates/components';
import { Blank, SortAsc, SortDesc } from '@contour/ui-templates/icons';
import { Fragment, useState } from 'react';

/*
@TODO: This component is an extension the OneTable, need to extract and with merge with the OneTable Component
@description: This component is used to display the same behaviour as OneTable with the ability to expand or collapse the rows and show content in the expanded row with icons to indicate the expandable state
*/

export type ExpandableNestedTableColumn<T, E> = Omit<
  OneTableColumn<T>,
  'footer'
> & {
  expandableItemKey?: keyof E;
  formatExpandableItem?: (item: E, index: number) => React.ReactNode;
};

type ExpandableNestedTableProps<T, E> = {
  data: T[];
  columns: ExpandableNestedTableColumn<T, E>[];
  isRowExpandable?: (row: T) => boolean;
  rowExpandableContent?: (row: T) => React.ReactNode;
  showExpandableIcon?: boolean;
};

const ExpandableNestedTable = <T, E>({
  data,
  columns,
  isRowExpandable,
  rowExpandableContent,
  showExpandableIcon
}: ExpandableNestedTableProps<T, E>) => {
  const [expandedRowIndex, setExpandedRowIndex] = useState('');

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showExpandableIcon && (
            <TableCell>
              <Blank />
            </TableCell>
          )}
          {columns.map(({ label, cellProps }, index) => (
            <TableCell key={`colheader-${index}`} scope="col" {...cellProps}>
              <Text weight={600} color="dark-3">
                {label}
              </Text>
            </TableCell>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item, index) => {
          const isExpandable = isRowExpandable && isRowExpandable(item);
          const rowExpandedContent =
            rowExpandableContent && rowExpandableContent(item);
          const rowIndex = `mainRow-${index}`;
          return (
            <Fragment key={rowIndex}>
              <TableRow key={rowIndex}>
                {showExpandableIcon && (
                  <TableCell
                    scope="col"
                    onClick={() =>
                      setExpandedRowIndex(
                        rowIndex === expandedRowIndex ? '' : rowIndex
                      )
                    }
                    key={`mainRowColCellIcon-${rowIndex}`}
                  >
                    {isExpandable ? (
                      expandedRowIndex ? (
                        <SortAsc />
                      ) : (
                        <SortDesc />
                      )
                    ) : (
                      <Blank />
                    )}
                  </TableCell>
                )}

                {columns.map(({ key, format, cellProps }, cIndex) => (
                  <TableCell key={`mainRowColCell-${cIndex}`} {...cellProps}>
                    {format
                      ? format(item, index) || '--'
                      : key && (
                          <Text wordBreak="break-all">
                            {String(item[key] ?? '--')}
                          </Text>
                        )}
                  </TableCell>
                ))}
              </TableRow>
              {isExpandable &&
                expandedRowIndex === rowIndex &&
                rowExpandedContent}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
};

export default ExpandableNestedTable;
