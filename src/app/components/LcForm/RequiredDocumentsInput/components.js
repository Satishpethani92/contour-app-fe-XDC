import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import { GridColumn, GridRow } from '../../Grid';

import DocumentRow from './DocumentRow';

export const StyledGridRow = styled(GridRow)`
  position: relative;
  border-bottom: solid 1px #e6e5e5;
  font-size: 14px;
  border: ${props =>
    props.hasChanged
      ? 'solid 1px #f1871b'
      : props.hasError
      ? 'solid 1px #f26363'
      : ''};
  border-radius: ${props => props.hasChanged && '3px'};
`;
export const HeaderGridColumn = styled(GridColumn)`
  padding-bottom: 4px;
  font-size: 12px;
  line-height: 1.33;
  color: #858585;
`;
export const HeaderTypeColumn = styled(HeaderGridColumn)`
  padding-left: 12px;
`;
export const StyledGridColumn = styled(GridColumn)`
  min-height: 58px;
  padding-top: 8px;
  padding-bottom: 8px;
`;
export const TypeColumn = styled(StyledGridColumn)`
  display: flex;
  padding-left: 12px;
`;
export const DescriptionColumn = styled(StyledGridColumn)`
  padding-right: 12px;
`;
export const AddDocumentButton = styled.div`
  color: #007bff;
  margin: 14px 0;
  cursor: pointer;
`;
export const Type = styled.div`
  margin: 14px 0;
  @media print {
    margin: 16px 0 0;
  }
`;
export const ActionContainer = styled.div`
  width: 24px;
  margin-right: 16px;
`;
export const StyledSvg = styled(SVG)`
  font-size: 20px;
  cursor: pointer;
  margin-top: 12px;
`;
export const StyledCheckBox = styled.input`
  margin: 16px 4px;
  @media print {
    margin: 16px 0 0;
  }
`;
export const StyledRemovedIcon = styled(SVG)`
  font-size: 16px;
  margin-top: 12px;
  margin-left: 2px;
`;
export const RemoveDocumentButton = ({ disabled, onRemove, ...props }) =>
  !disabled && (
    <StyledSvg {...props} src="/assets/svgs/trash-a.svg" onClick={onRemove} />
  );
export const RemovedDocumentRow = styled(DocumentRow)`
  color: #858585;
`;
export const OtherDocumentRow = styled(DocumentRow)`
  border: ${props => props.hasError && 'solid 1px #f26363'};
`;
