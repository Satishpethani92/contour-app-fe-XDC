import React from 'react';
import { useTable, useSortBy, useBlockLayout } from 'react-table';
import styled from 'styled-components';
import { LoadingBar } from 'Voltron/ui/components/styled/Loader';
import { TextSm } from 'Voltron/ui/components/styled/Texts';
import { colors } from 'Voltron/ui/components/Variables';

const TableNoRecordText = styled(TextSm)`
  font-style: italic;
  text-align: center;
`;

const TableRow = styled.tr`
  cursor: pointer;
  background-color: ${props =>
    props.highlight ? colors.cloudGray : 'transparent'};
`;

// TODO: suport nested headers
const TableHeaderRows = ({ headerGroups, cell }) => {
  return headerGroups.map(({ getHeaderGroupProps, headers }, index) => (
    <tr {...getHeaderGroupProps()} key={index}>
      {headers.map(cell)}
    </tr>
  ));
};

const TableHeaderCell = ({
  getHeaderProps,
  getSortByToggleProps,
  id,
  render,
  isSorted,
  isSortedDesc
}) => {
  return (
    <th {...getHeaderProps(getSortByToggleProps())} key={id}>
      {render('Header')}
      <span className="react-table--sort">
        {isSorted ? (
          isSortedDesc ? (
            <img alt="arrow-up" src="/assets/images/icons/arrow-up.png" />
          ) : (
            <img alt="arrow-down" src="/assets/images/icons/arrow-down.png" />
          )
        ) : null}
      </span>
    </th>
  );
};

const TableRows = ({ rows, prepareRow, onRowClick }) => {
  return rows.map(row => {
    prepareRow(row);
    const rowProps = row.getRowProps({
      highlight: row.original.hasAction,
      onClick: () => onRowClick(row.original)
    });

    return (
      <TableRow {...rowProps} key={row.id}>
        {row.cells.map(({ getCellProps, render }, index) => {
          return (
            <td {...getCellProps()} key={index}>
              {render('Cell')}
            </td>
          );
        })}
      </TableRow>
    );
  });
};

/* Use header groups to deduce number of loading bar columns */
const TableLoading = ({ headerGroups }) => {
  return (
    <TableHeaderRows
      headerGroups={headerGroups}
      cell={({ getHeaderProps, isVisible, id }) =>
        isVisible ? (
          <td {...getHeaderProps()} key={id}>
            <LoadingBar />
          </td>
        ) : null
      }
    />
  );
};

const TableNoRecord = ({ children }) => {
  return (
    <tr>
      <td>
        {typeof children === 'string' ? (
          <TableNoRecordText>{children}</TableNoRecordText>
        ) : (
          <children />
        )}
      </td>
    </tr>
  );
};

const Table = ({ columns, data, loading, noData, onRowClick }) => {
  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    useTable(
      {
        columns,
        data
      },
      useSortBy,
      useBlockLayout
    );

  return (
    <table {...getTableProps()} className="react-table">
      <thead>
        <TableHeaderRows headerGroups={headerGroups} cell={TableHeaderCell} />
      </thead>
      <tbody {...getTableBodyProps()}>
        {loading ? (
          <TableLoading headerGroups={headerGroups} />
        ) : rows.length ? (
          <TableRows
            rows={rows}
            prepareRow={prepareRow}
            onRowClick={onRowClick}
          />
        ) : (
          <TableNoRecord>{noData}</TableNoRecord>
        )}
      </tbody>
    </table>
  );
};

export default Table;
