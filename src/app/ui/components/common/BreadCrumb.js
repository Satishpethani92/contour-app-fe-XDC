import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled, { css } from 'styled-components';

import { colors } from '../Variables';

const ItemWrapper = styled.span`
  color: ${props => (props.isLastItem ? colors.steelGray : colors.slateGray)};
`;

const Item = styled.span`
  margin: 0 12px;
  font-size: 14px;
  vertical-align: middle;
  ${props =>
    props.clickable &&
    css`
      cursor: pointer;
      :hover {
        text-decoration: underline;
      }
    `};
`;

const StyledSVG = styled(SVG)`
  vertical-align: middle;
  color: ${colors.steelGray};
`;

const BreadCrumb = ({ items = [], separator, onItemClick }) => {
  const { t } = useTranslation();
  return (
    <div>
      {items.map((item, index) => {
        const isLastItem = index === items.length - 1;
        return (
          <ItemWrapper key={item.value} isLastItem={isLastItem}>
            <Item onClick={onItemClick} clickable={item.clickable}>
              {t(item.label)}
            </Item>
            {!isLastItem &&
              (separator || (
                <StyledSVG src="/assets/icons/chevron-right.svg" />
              ))}
          </ItemWrapper>
        );
      })}
    </div>
  );
};

export default BreadCrumb;
