import React from 'react';
import withHomeLayout from 'src/appv2/containers/Common/HomeLayout';
import styled from 'styled-components';
import {
  Alert,
  Button,
  Text,
  Box,
  Menu,
  MenuItem
} from '@contour/ui-templates/components';
import { AccordionExpand } from '@contour/ui-templates/icons';
import { useTranslation } from 'react-i18next';
import DcListHeader from './DcListHeader';
import DcTable from './DcTable';
import SVG from 'react-inlinesvg';
import { PRODUCT } from 'src/appv2/constant/Product';
import { ReloadPanel } from 'src/app/ui/components/common/ErrorPanels';
import Panel from 'src/appv2/components/Panel';
import { HeaderLg } from 'src/app/ui/components/styled/Texts';
import { useDispatch, useSelector } from 'react-redux';
import { DcListState } from '../redux/dcListSlice';
import { useDcListType } from '../hooks';
import { fetchDcListAll } from '../redux/thunks';
import { DcListRow, LcSummary } from '../utils/dcToRow';
import store from 'src/store';
import ProgressBar from 'src/app/components/Common/ProgressBar';

const DcListContainer = styled.div`
  margin: 32px;
`;

const DcListPageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  margin: 32px 0px;
`;

const ExportButton = styled.button`
  color: #858585;
  display: flex;
  align-items: center;
  justify-content: end;
  margin-bottom: 20px;
  font-size: 14px;
  &:hover {
    border-color: #ddd;
  }

  span {
    padding-left: 5px;
  }
`;

const ExportProgressContainer = styled.div`
  margin-bottom: 20px;
  width: 100%;
`;

const StyledProgressBar = styled(ProgressBar)`
  margin-bottom: 8px;
  div {
    height: 8px;
  }
  .current {
    top: -8px;
  }
`;

const ProgressText = styled.div`
  font-size: 12px;
  color: #858585;
  text-align: right;
`;

type DcListViewProps = {
  createDCList: MenuItem[];
  alertMessage: string;
  disabled: boolean;
  error: string;
  dcListType: string;
  isCreateDcAllowed: boolean;
  onTemplates: () => void;
  onReload: () => void;
};

type DcTableState = {
  dcList: DcListState;
};

const DcListView: React.FC<DcListViewProps> = ({
  createDCList,
  alertMessage,
  disabled,
  error,
  dcListType,
  isCreateDcAllowed,
  onTemplates,
  onReload
}) => {
  const { t } = useTranslation();
  const { allDcList, totalCount } =
    useSelector((state: DcTableState) => state.dcList) || {};
  const type = useDcListType();
  const dispatch = useDispatch();

  const [isExporting, setIsExporting] = React.useState(false);
  const [exportProgress, setExportProgress] = React.useState(0);
  const progressIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  const downloadCSV = async () => {
    // Prevent multiple simultaneous exports
    if (isExporting) return;

    try {
      setIsExporting(true);
      setExportProgress(0);

      // Start progress animation: 0% to 90% over 30 seconds
      const startTime = Date.now();
      const duration = 30000; // 30 seconds
      const targetProgress = 90;

      progressIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(
          (elapsed / duration) * targetProgress,
          targetProgress
        );
        setExportProgress(progress);
      }, 100); // Update every 100ms for smooth animation

      // Fetch all data first if not already loaded or incomplete
      if (!allDcList || allDcList.length < totalCount) {
        await dispatch(
          fetchDcListAll({
            size: totalCount,
            t,
            type,
            currentPage: 1,
            searchTerm: ''
          })
        );
      }

      // Get fresh data from Redux store after dispatch completes
      const state = store.getState();
      const freshAllDcList = state.dcList.allDcList;

      // Transform data directly from fresh state
      const dataToExport =
        freshAllDcList?.map((lcItem: DcListRow) => {
          const splitRefence = lcItem.destination.split('/');
          const { beneficiary, amount, expiryDate, lcRef } =
            lcItem.lcSummary as LcSummary;
          return {
            contourId: splitRefence[3].split('-')[0],
            referenceNo: lcRef,
            beneficiary,
            amount: amount ?? '-',
            expiryDate: expiryDate ?? '-',
            dcStatus: lcItem.lcStatus?.mainStatus ?? '-',
            amendmentStatus: lcItem.locAmendStatus?.status ?? '-',
            presentationStatus: lcItem.dpStatus?.status ?? '-'
          };
        }) || [];

      if (dataToExport.length === 0) {
        alert('No data to export');
        return;
      }

      const headers = `${process.env.PRODUCT_NAME} Id,Reference No,Beneficiary,Amount,Expiry Date,DC Status,Amendment Status,Presentation Status\n`;
      const rows = dataToExport
        .map((row: any) => Object.values(row).join(','))
        .join('\n');
      const csvContent = headers + rows;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'DC_data_export.csv';
      link.click();

      // Complete progress to 100%
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      setExportProgress(100);
    } catch (exportError) {
      console.error('Export failed:', exportError);
      alert('Export failed. Please try again.');
    } finally {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <DcListContainer>
      {alertMessage && <Alert message={alertMessage} />}
      <DcListPageHeader>
        <HeaderLg>
          {dcListType === PRODUCT.DC_EXPORT
            ? t('common.label.exportDC')
            : t('common.label.importDC')}
        </HeaderLg>
        <Box direction="column">
          {isExporting ? (
            <ExportProgressContainer>
              <StyledProgressBar percentage={exportProgress} />
              <ProgressText>
                {t(
                  'features.UserManagement.AuditTrail.components.AuditTrailExport.button.exportCSV'
                )}
              </ProgressText>
            </ExportProgressContainer>
          ) : (
            <ExportButton onClick={downloadCSV} disabled={isExporting}>
              <SVG src="/assets/svgs/exit-door.svg" />
              <Text size="small">
                {t(
                  'features.UserManagement.AuditTrail.components.AuditTrailExport.button.exportCSV'
                )}
              </Text>
            </ExportButton>
          )}
          {isCreateDcAllowed && (
            <Box direction="row" gap="small">
              <Button plain onClick={onTemplates}>
                <Text color="brand" weight="bold">
                  {t('features.DCApplication.label.manageTemplates')}
                </Text>
              </Button>

              <Menu
                label={t('common.button.createNewDC')}
                primary
                icon={<AccordionExpand size="small" />}
                disabled={disabled}
                dropProps={{
                  align: { top: 'bottom', right: 'right' }
                }}
                items={createDCList}
              />
            </Box>
          )}
        </Box>
      </DcListPageHeader>
      <Panel>
        {error ? (
          <ReloadPanel errorMessage={error} onClick={onReload} />
        ) : (
          <>
            <DcListHeader />
            <DcTable />
          </>
        )}
      </Panel>
    </DcListContainer>
  );
};

const DcListViewWithHomeLayout = withHomeLayout(DcListView);
export default DcListViewWithHomeLayout;
