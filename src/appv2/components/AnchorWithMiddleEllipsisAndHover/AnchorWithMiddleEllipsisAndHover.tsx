import React from 'react';
import {
  Anchor,
  Drop,
  Box,
  AnchorExtendedProps
} from '@contour/ui-templates/components';
import { useState, useLayoutEffect, useRef, useMemo } from 'react';
import styled from 'styled-components';

const StyledAnchor = styled(Anchor)`
  white-space: nowrap;
`;

/**
 * @description: A component that displays a Anchor that is truncated with ellipses in middle of the text
 * and displays a full text (without truncated) when hovered.
 * @notes: The parent element should have fixed width.
 * @todo: Can add event listeners to the useLayoutEffect to track window resize and show/hide truncated text.
 */
const AnchorWithMiddleEllipsisAndHover = ({
  label,
  ...anchorProps
}: AnchorExtendedProps & {
  label: string;
}) => {
  const [isTextOverflowing, setIsTextOverflowing] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (ref.current) {
      const { scrollWidth, clientWidth } = ref.current;
      setIsTextOverflowing(scrollWidth > clientWidth);
    }
  }, []);

  const formattedLabel = useMemo(() => {
    if (isTextOverflowing && ref.current) {
      const textWithSpaceForEllipsis = ref.current.clientWidth - 5;
      const perCharacterPixels = Math.ceil(
        ref.current.scrollWidth / label.length
      );
      const frontTextNumberOfCharactersRequired = Math.ceil(
        Math.ceil(textWithSpaceForEllipsis / 2) / perCharacterPixels
      );
      const secondTextNumberOfCharactersRequired = Math.ceil(
        (textWithSpaceForEllipsis -
          frontTextNumberOfCharactersRequired * perCharacterPixels) /
          perCharacterPixels
      );
      return `${label.slice(
        0,
        frontTextNumberOfCharactersRequired
      )}...${label.slice(-secondTextNumberOfCharactersRequired)}`;
    }
    return label;
  }, [label, isTextOverflowing]);

  return (
    <Box
      ref={ref}
      onMouseEnter={() => isTextOverflowing && setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {!isHovering && <StyledAnchor label={formattedLabel} {...anchorProps} />}
      {isHovering && ref.current && (
        <Drop target={ref.current} background="cloudGrey">
          <Anchor
            color="slateGrey"
            label={label}
            {...anchorProps}
            underline={false}
          />
        </Drop>
      )}
    </Box>
  );
};

export default AnchorWithMiddleEllipsisAndHover;
