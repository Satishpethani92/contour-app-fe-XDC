import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';

import { PRODUCT } from '../../../constant/Product';
import { userService } from '../../../../app/services';
import Table from '../../../../app/ui/components/common/Table';
import { getTableContainerWidth } from '../../../../app/utils/common';
import { useDcListType } from '../hooks';

import {
  GetReferenceNumberFormatted,
  GetAmountFormatted,
  GetAmountHeaderFormatted,
  GetCurrencyFormatted,
  GetExpiryDateHeaderFormatted,
  GetDCStatusFormatted,
  GetAmendmentStatusFormatted,
  GetPresentationStatusFormatted,
  GetApplicantName,
  GetBeneficiaryName,
  GetExpiryDateFormatted
} from './TableComponents';

import { DcListState } from 'src/appv2/features/DcList/redux/dcListSlice';
import { DcListRow } from '../utils/dcToRow';

type DcTableState = {
  dcList: DcListState;
};
type DcTableProps = object;

const DcTable: React.FC<DcTableProps> = () => {
  const history = useHistory();
  const tableWidth = getTableContainerWidth(85);
  const type = useDcListType();
  const { list, isLoading } =
    useSelector((state: DcTableState) => state.dcList) || {};
  const { t } = useTranslation();
  const shouldShowApplicant = userService.isBank()
    ? type === PRODUCT.DC_IMPORT
    : type !== PRODUCT.DC_IMPORT;

  const onRowClick = (row: DcListRow) => {
    userService.setCurrentRole(row.userRole);
    history.push(`${row.destination}?type=${type}`);
  };

  const getWidthFromPercentage = (widthInPercentage: number) => {
    return (tableWidth * widthInPercentage) / 100;
  };

  const columns = [
    {
      Header: t('features.DcList.components.DcTable.label.referenceNumber'),
      accessor: (row: DcListRow) => row,
      disableSortBy: true,
      Cell: ({ value }: { value: DcListRow }) =>
        GetReferenceNumberFormatted(value),
      width: getWidthFromPercentage(10)
    },
    {
      Header: shouldShowApplicant
        ? t('common.label.applicant')
        : t('common.label.beneficiary'),
      accessor: (row: DcListRow) =>
        shouldShowApplicant ? GetApplicantName(row) : GetBeneficiaryName(row),
      disableSortBy: true,
      width: getWidthFromPercentage(17.5)
    },
    {
      Header: () => GetAmountHeaderFormatted(),
      id: 'Amount',
      accessor: (row: DcListRow) => row,
      disableSortBy: true,
      Cell: ({ value }: { value: DcListRow }) => GetAmountFormatted(value),
      width: getWidthFromPercentage(10)
    },
    {
      id: 'Currency',
      accessor: (row: DcListRow) => GetCurrencyFormatted(row),
      disableSortBy: true,
      width: getWidthFromPercentage(5)
    },
    {
      Header: () => GetExpiryDateHeaderFormatted(),
      id: 'ExpiryDate',
      accessor: (row: DcListRow) => GetExpiryDateFormatted(row),
      disableSortBy: true,
      width: getWidthFromPercentage(10)
    },
    {
      Header: t('features.DcList.components.DcTable.label.dcStatus'),
      accessor: (row: DcListRow) => row,
      disableSortBy: true,
      Cell: ({ value }: { value: DcListRow }) => GetDCStatusFormatted(value),
      width: getWidthFromPercentage(15.5)
    },
    {
      Header: t('features.DcList.components.DcTable.label.amendmentStatus'),
      accessor: (row: DcListRow) => row,
      disableSortBy: true,
      Cell: ({ value }: { value: DcListRow }) =>
        GetAmendmentStatusFormatted(value),
      width: getWidthFromPercentage(15)
    },
    {
      Header: t('features.DcList.components.DcTable.label.presentationStatus'),
      accessor: (row: DcListRow) => row,
      disableSortBy: true,
      Cell: ({ value }: { value: DcListRow }) =>
        GetPresentationStatusFormatted(value),
      width: getWidthFromPercentage(17)
    }
  ];

  return (
    <Table
      columns={columns}
      data={list}
      loading={isLoading}
      noData={t('common.text.noRecordsFound')}
      onRowClick={onRowClick}
    />
  );
};

export default DcTable;
