import React from 'react';
import { forwardRef, useState } from 'react';
import styled, { css, useTheme } from 'styled-components';
import { Box, Button } from '@contour/ui-templates/components';
import { VisibilityOff, VisibilityOn } from '@contour/ui-templates/icons';
import { TextInput, TextInputProps } from './TextInput';

const StyledBox = styled(Box)`
  position: relative;
`;

const StyledButton = styled(Button).attrs({ plain: true })`
  position: absolute;
  top: 0;
  bottom: 0;
  ${({ theme }) =>
    theme.global?.control?.border &&
    css`
      right: ${theme.global?.control?.border?.width};
      border: ${theme.global?.control?.border?.width} solid transparent;
    `}
`;

const PasswordInput = forwardRef<HTMLInputElement, TextInputProps>(
  // eslint-disable-next-line react/prop-types
  ({ hasError, ...rest }: TextInputProps, ref) => {
    const [reveal, setReveal] = useState<boolean>(false);
    const theme = useTheme();
    return (
      <StyledBox overflow="visible">
        <TextInput
          hasError={hasError}
          ref={ref as any}
          type={reveal ? 'text' : 'password'}
          {...rest}
        />
        <StyledButton
          onClick={() => setReveal(current => !current)}
          tabIndex={-1}
        >
          <Box
            background={theme.global?.colors?.['light-1']}
            pad={{
              vertical:
                typeof theme.global?.input?.padding !== 'string'
                  ? theme.global?.input?.padding?.vertical
                  : theme.global?.input?.padding,
              right:
                typeof theme.global?.input?.padding !== 'string'
                  ? theme.global?.input?.padding?.horizontal
                  : theme.global?.input?.padding
            }}
          >
            {reveal ? <VisibilityOff /> : <VisibilityOn />}
          </Box>
        </StyledButton>
      </StyledBox>
    );
  }
);

export default PasswordInput;
