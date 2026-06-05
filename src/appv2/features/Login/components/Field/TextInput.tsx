import styled, { css } from 'styled-components';
import {
  TextInput as TI,
  TextInputProps as TIProps,
  normalizeColor
} from '@contour/ui-templates/components';

export type TextInputProps = { hasError?: boolean } & TIProps;

export const TextInput = styled(TI)<{ hasError?: boolean }>`
  ${({ hasError, focusIndicator, theme }) => {
    return [
      css`
        color: ${normalizeColor('text', theme)} !important;
      `,
      focusIndicator &&
        !hasError &&
        css`
          &:focus {
            border: 2px solid currentColor !important;
            box-shadow: none;
          }
        `,
      hasError &&
        css`
          border: 2px solid ${theme.global?.colors?.['status-error']} !important;
        `
    ];
  }}
`;
