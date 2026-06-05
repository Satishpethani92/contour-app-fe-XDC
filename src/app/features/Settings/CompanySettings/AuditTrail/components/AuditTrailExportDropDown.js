import React, { useCallback, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import useOnClickOutside from '../../../../../hooks/useOnClickOutside';
import { httpService, loadingService } from '../../../../../services';
import { format } from '../../../../../wrappers/datefns';
import { buildAuditTrailQueryParams } from '../utils';

const AuditTrailExportDropDown = ({ queryParams }) => {
  const { t } = useTranslation();
  const [isExpanded, toggleDropDown] = useState(false);
  const closeDropDown = useCallback(() => toggleDropDown(false), []);
  const dropDownRef = useRef(null);
  useOnClickOutside(dropDownRef, closeDropDown);

  const exportAuditTrail = async queryParams => {
    toggleDropDown(false);
    loadingService.show();

    try {
      const res = await httpService.exportAuditTrail(
        buildAuditTrailQueryParams(queryParams)
      );
      const blob = new Blob([res], { type: res.type });

      if (window.navigator && window.navigator.msSaveOrOpenBlob) {
        window.navigator.msSaveOrOpenBlob(blob);
        return;
      } else {
        const anchor = document.createElement('a');
        anchor.href = window.URL.createObjectURL(blob);
        anchor.target = '_blank';
        anchor.download = `audit-trail_${format(
          new Date(),
          'yy-MM-dd_HH-mm'
        )}.csv`;
        anchor.click();
      }
    } catch (e) {
      console.error(e);
    }

    loadingService.hide();
  };

  return (
    <ExportContainer ref={dropDownRef}>
      <ExportButton onClick={() => toggleDropDown(!isExpanded)}>
        <SVG src="/assets/svgs/exit-door.svg" />
        <span>
          {t(
            'features.UserManagement.AuditTrail.components.AuditTrailExport.button.exportCSV'
          )}
        </span>
      </ExportButton>
      {isExpanded && (
        <ExportDropDown>
          <li onClick={() => exportAuditTrail()}>
            {t(
              'features.UserManagement.AuditTrail.components.AuditTrailExport.button.exportAllRecords'
            )}
          </li>
          <li onClick={() => exportAuditTrail(queryParams)}>
            {t(
              'features.UserManagement.AuditTrail.components.AuditTrailExport.button.exportWithFilter'
            )}
          </li>
        </ExportDropDown>
      )}
    </ExportContainer>
  );
};

const ExportContainer = styled.div`
  position: relative;
`;

const ExportButton = styled.button`
  color: #858585;
  display: flex;
  align-items: center;
  padding: 8px 15px;
  font-size: 10px;
  &:hover {
    border-color: #ddd;
  }

  span {
    padding-left: 5px;
  }
`;

const ExportDropDown = styled.ul`
  position: absolute;
  right: 0;
  top: 100%;
  width: 120px;
  box-shadow: 0 2px 4px 0 rgba(133, 133, 133, 0.5);
  background: #ffffff;
  li {
    width: 100%;
    padding: 8px;
    border-bottom: 1px solid #ddd;
    cursor: pointer;
    font-size: 10px;
    color: #757575;
    &:last-child {
      border: none;
    }
  }
`;

export default AuditTrailExportDropDown;
