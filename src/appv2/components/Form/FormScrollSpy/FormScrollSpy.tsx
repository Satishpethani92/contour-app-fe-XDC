import React from 'react';
import { useEffect, useState } from 'react';
import Switch from 'react-switch';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-scroll';
import styled, { css } from 'styled-components';
import { Box, Text } from '@contour/ui-templates/components';
import FormScrollSpyBadge from './FormScrollSpyBadge';
import { getPanelsSelector, setPanelOrder } from '../redux';
import { FORM_PANEL_DOM_SELECTOR } from '../utils';
import { t } from 'i18next';

const OFFSET = '2px';

export const StyledLink = styled(Link)`
  ${({ theme }) => css`
    color: ${typeof theme.global?.colors?.text === 'string'
      ? theme.global?.colors?.text
      : theme.global?.colors?.text?.light};
    padding-left: calc(${theme.global?.edgeSize?.small} + ${OFFSET});
    margin-left: -${OFFSET};
    cursor: pointer;
    &:not(:first-child) {
      margin-top: ${theme.global?.edgeSize?.small};
    }
    &.active {
      color: ${theme.global?.colors?.brand};
      font-weight: bold;
      border-left: ${OFFSET} solid ${theme.global?.colors?.brand};
    }
  `}
`;
const StyledSwitch = styled(Switch)`
  vertical-align: middle;
  margin-left: 16px;
`;

const Container = styled.div`
  display: flex;
  align-items: center;
  margin-top: 30px;
  gap: 8px;
`;

type FormScrollSpyProps = {
  header: string;
  container: string;
  offset?: number;
  toggleSwift?: () => void;
  isSwiftToggle?: boolean;
};

const FormScrollSpy = ({
  header,
  offset,
  container,
  toggleSwift,
  isSwiftToggle = false
}: FormScrollSpyProps) => {
  const dispatch = useDispatch();
  const panels = useSelector(getPanelsSelector);
  const [bottomed, setBottomed] = useState(false);

  useEffect(() => {
    const containerElement = document.querySelector(`#${container}`);
    if (containerElement) {
      const containerPanels: string[] = [];
      containerElement
        .querySelectorAll(FORM_PANEL_DOM_SELECTOR)
        .forEach(panelElement => containerPanels.push(panelElement.id));

      const orderDiffers =
        JSON.stringify(containerPanels) !==
        JSON.stringify(panels.map(({ id }) => id));

      if (orderDiffers) {
        dispatch(setPanelOrder(containerPanels));
      }
    }
  }, [container, dispatch, panels]);

  useEffect(() => {
    const containerElement = document.querySelector(`#${container}`);

    const handleScroll = (e: any) => {
      const scrollingElement = e.target;

      const difference =
        scrollingElement.scrollHeight -
        scrollingElement.scrollTop -
        scrollingElement.clientHeight;

      // Handle decimal precision in bottom check.
      setBottomed(Math.abs(difference) <= 1);
    };

    containerElement?.addEventListener('scroll', handleScroll, {
      passive: true
    });
    return () => {
      containerElement?.removeEventListener('scroll', handleScroll);
    };
  }, [container]);

  return (
    <Box>
      <Text
        size="small"
        weight={600}
        color="dark-3"
        margin={{ bottom: 'small' }}
      >
        {header}
      </Text>
      <Box border={{ size: OFFSET, side: 'left' }}>
        {panels.map(
          ({ id, title, errorFields }, index, arr) =>
            id && (
              <StyledLink
                key={id}
                to={id}
                containerId={container}
                offset={offset}
                duration={300}
                spy
                smooth
                activeClass={!bottomed ? 'active' : ' '}
                className={bottomed && index + 1 === arr.length ? 'active' : ''}
              >
                <Box direction="row" align="center" justify="between">
                  <Text>{title}</Text>
                  <FormScrollSpyBadge validationErrors={errorFields.length} />
                </Box>
              </StyledLink>
            )
        )}
      </Box>
      <Container>
        <StyledSwitch
          height={24}
          width={48}
          onChange={toggleSwift ? toggleSwift : () => {}}
          checked={isSwiftToggle}
          uncheckedIcon={false}
          checkedIcon={false}
          onColor="#0277BD"
        />
        <Text size="small" weight={400} color="#0277BD">
          {t('common.LcForm.swiftToggleName')}
        </Text>
      </Container>
    </Box>
  );
};

FormScrollSpy.defaultProps = {
  offset: -300
};

export default FormScrollSpy;
