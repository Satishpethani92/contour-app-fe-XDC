import React from 'react';
import { useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';

const Preview = ({ primaryColor, secondaryColor, backgroundImage }) => {
  const { t } = useTranslation();
  return (
    <>
      <label className="lc-form-label">{t('common.label.preview')}</label>
      <div className="preview-container">
        <div className="preview-header">
          <div className="preview-logo" style={{ backgroundImage }}></div>
          <div className="preview-navbar">
            {/* TODO: show alert icon */}
            <DummyAvatar
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            >
              A
            </DummyAvatar>
          </div>
        </div>
        <div className="preview-sidemenu">
          <DummyMenu>
            <DummyLine isHighlighted>
              <DummySquare isHighlighted />
              <DummyItem isHighlighted />
            </DummyLine>
            <DummyLine>
              <DummySquare />
              <DummyItem />
            </DummyLine>
            <DummyLine>
              <DummySquare />
              <DummyItem />
            </DummyLine>
          </DummyMenu>
        </div>
        <div className="preview-body">
          <div className="preview-buttons">
            <DummyButton
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            >
              Button
            </DummyButton>
            <DummyButton
              className="is-primary"
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            >
              Button
            </DummyButton>
          </div>
          <div className="preview-table">
            <DummyListRow />
            <DummyListRow />
            <DummyListRow />
            <DummyListRow />
            <DummyListRow />
          </div>
        </div>
      </div>
    </>
  );
};

const DummyAvatar = styled.div`
  border-radius: 50%;
  display: inline-block;
  background-color: ${props => props.primaryColor};
  color: ${props => props.secondaryColor};
  width: 12px;
  height: 12px;
  padding: 3px;
  font-size: 6px;
  line-height: 1;
  text-align: center;
`;

const DummyItem = styled.span`
  width: 24px;
  height: 6px;
  margin-right: 6px;
  border-radius: 1px;
  background-color: #ffffff;
  display: inline-block;
  vertical-align: middle;

  ${props =>
    !props.isHighlighted &&
    css`
      opacity: 0.5;
    `}
`;

const DummySquare = styled(DummyItem)`
  width: 6px;
`;

const DummyListRow = styled(DummyItem)`
  width: 100%;
  height: 20px;
  border-radius: 3px;
  background-color: #eeeeee;
  margin-bottom: 16px;
`;

const DummyMenu = styled.div`
  margin-top: 4px;
`;

const DummyLine = styled.div`
  padding-left: 20%;
`;

const DummyButton = styled.button`
  width: 32px;
  height: 12px;
  padding: 2px 4px;
  font-size: 6px;
  line-height: 1;
  background-color: #ffffff;
  border: 1px solid ${props => props.primaryColor};
  color: ${props => props.primaryColor};

  &.is-primary {
    background-color: ${props => props.primaryColor};
    color: ${props => props.secondaryColor};
  }
`;

export default Preview;
