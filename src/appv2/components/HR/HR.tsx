import styled from 'styled-components';
import { EdgeSizeType, normalizeColor } from '@contour/ui-templates/components';

type HRProps = {
  text?: string;
  margin?: EdgeSizeType;
  background?: string;
  color?: string;
};

const HR = styled.hr<HRProps>`
  position: relative;
  width: 100%;
  text-align: center;
  overflow: visible;
  ${({ theme, text, color, background, margin }) => {
    const marginSize = theme.global?.edgeSize?.[margin ?? 'large'];
    const padSize = theme.global?.edgeSize?.xsmall;

    const dimension = theme.text?.small;
    const size = dimension?.size ?? '12px';
    const height = dimension?.height ?? '22px';

    // eslint-disable-next-line radix
    const offset = parseInt(height) / 2;

    let styles = `background-color: ${normalizeColor(
      theme.global?.control?.border?.color ?? 'graniteGrey',
      theme
    )};
    height: ${theme.global?.control?.border?.width};
    margin-top: ${marginSize};
    margin-bottom: ${marginSize};`;

    if (text) {
      styles += `:after {
        content: "${text}";
        position: absolute;
        top: -${offset}px;
        font-size: ${size};
        line-height: ${height};
        color: ${normalizeColor(color ?? 'steelGrey', theme)};
        background-color: ${normalizeColor(background ?? 'white', theme)};
        padding-left: ${padSize};
        padding-right: ${padSize};
      }`;
    }

    return styles;
  }}
`;

export default HR;
