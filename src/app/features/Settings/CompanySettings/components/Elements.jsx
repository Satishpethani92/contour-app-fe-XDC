import React from 'react';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';

import Button from '../../../../components/Common/Button';
import EmptyListPlaceholder from '../../../../components/Common/EmptyListPlaceholder';
import DefaultSectionSeparator from '../../../../components/Common/SectionSeparator';
import { Section } from '../../components/Elements';

export const Title = styled.div`
  font-size: 21px;
  font-weight: bold;
  line-height: 24px;
  color: #4a4a4a;
  margin: 8px 0 24px 0;
`;

export const Wrapper = styled.div`
  border-radius: 9px;
  box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
  font-size: 12px;
  padding: 32px 0 4px;
  height: 90vh;
  overflow-x: hidden;
  overflow-y: scroll;
  ${props =>
    props.disabledVerticalPadding &&
    css`
      padding: 0;
    `}

  ${Section} {
    padding: 40px 90px;
  }
`;

export const SectionSeparator = () => (
  <DefaultSectionSeparator color="#e4e8eb" height="2px" />
);

export const CreateButtonWrapper = styled(Button)`
  border: none;
  padding: 8px 16px;
  margin-left: 16px;
  svg {
    height: 16px;
    margin-right: 8px;
  }
  svg,
  span {
    vertical-align: middle;
  }

  span {
    font-size: 12px;
    line-height: 14px;
  }
`;

export const CreateButton = ({ onClick, label, icon }) => {
  return (
    <CreateButtonWrapper
      primaryColor="#002355"
      secondaryColor="#FFFFFF"
      smallText
      onClick={onClick}
    >
      <SVG src={icon} />
      <span className="self-center">{label}</span>
    </CreateButtonWrapper>
  );
};

export const FormContainer = styled.div`
  background-color: #ffffff;
  border-radius: 9px;
  box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.05);
  padding: 24px 16px;
`;

export const FormTitle = styled.div`
  padding: 0 8px;
  font-size: 18px;
  font-weight: bold;
  color: #4a4a4a;
  margin-bottom: 16px;
`;

export const StatusWrapper = styled.div`
  ${props =>
    (props.status?.includes('PENDING') ||
      (props.status?.includes('REJECTED') && !props.canExecute)) &&
    css`
      font-style: italic;
      color: #afafaf;
    `}

  ${props =>
    props.status?.includes('REJECTED') &&
    props.canExecute &&
    css`
      color: #c71515;
    `}

    svg, span {
    vertical-align: middle;
  }

  svg {
    margin-right: 8px;
  }
`;

export const NoticeWrapper = styled.div`
  margin: 40px 16px 0;
`;

export const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 40px 90px;
`;

export const StyledEmptyListPlaceholder = styled(EmptyListPlaceholder)`
  text-align: center;
`;

export const FlagWrapper = styled.span`
  position: absolute;
  top: 25px;
  left: 16px;
  z-index: 999;
  -ms-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`;

export const Flag = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 5px;
  background-color: #f26363;
`;
