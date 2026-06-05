/* eslint-disable react-hooks/exhaustive-deps */

import React, { useState, useEffect } from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import { colors } from '../Variables';

export const Alert = ({ type, content }) => {
  const [theme, setTheme] = useState({
    bgColor: colors.lightRed,
    icon: 'error-filled'
  });

  useEffect(() => {
    setThemeForBanner();
  }, []);

  const setThemeForBanner = () => {
    switch (type) {
      case 'error':
        return setTheme({
          bgColor: colors.lightRed,
          icon: 'error-filled'
        });
      case 'success':
        return setTheme({
          bgColor: colors.lightGreen,
          icon: 'success-filled'
        });
      case 'warning':
        return setTheme({
          bgColor: colors.lightAmber,
          icon: 'warning-filled'
        });
      case 'info':
        return setTheme({
          bgColor: colors.lightBlue,
          icon: 'info-filled'
        });
      default:
        return;
    }
  };

  return (
    <MsgBanner bgColor={theme.bgColor} data-testid="message-banner">
      <div>
        <SVG src={`/assets/icons/${theme.icon}.svg`} />
      </div>
      <MsgContent data-testid="message">{content} </MsgContent>
    </MsgBanner>
  );
};

const MsgBanner = styled.div`
  color: ${colors.ironGray};
  background: ${props => props.bgColor};
  border-radius: 4px;
  padding: 12px 16px;
  display: flex;
`;

const MsgContent = styled.span`
  font-size: 14px;
  line-height: 21px;
  margin-left: 8px;
`;
