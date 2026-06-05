import React from 'react';
import {
  Text,
  Box,
  Button,
  TextExtendedProps,
  Collapsible
} from '@contour/ui-templates/components';
import { useState, useRef, useMemo, useLayoutEffect } from 'react';
import styled from 'styled-components';

const StyledText = styled<
  React.FC<TextExtendedProps & { isItemOverflowingMaxLimit: boolean }>
>(Text)`
  white-space: ${props =>
    props.isItemOverflowingMaxLimit ? 'normal' : 'nowrap'};
`;

const HorizontalExpandableList = ({
  list,
  label,
  showMoreLabelWithCount,
  defaultListItemMaxCharLimit = 127,
  ...textProps
}: TextExtendedProps & {
  list: string[];
  label: string;
  showMoreLabelWithCount: (count: number) => string | React.ReactNode;
  defaultListItemMaxCharLimit?: number;
}) => {
  const [openFullList, setOpenFullList] = useState<boolean>(false);
  const [subList1, setSubList1] = useState<string[]>(list);
  const ref = useRef<HTMLDivElement>(null);

  /*
  @description: 
  Show sublist1 with last item as (index - 1) where index is the found index value of the item which is overflowing the client width 
  Initilise the open state to false, and calculate the first sublist based on 
  the ref client width and total list item label length scrollable width.
  By default keep 3 characters buffer to show the button which will be clicked to expand the list. 
  If the list items length is less than the ref client width, then show the full list.
  If the list items length is more than the ref client width, then show the first sublist.
  Show atleast 1 item of the list in SubList1 even if the first item is overflowing the client width
  */
  useLayoutEffect(() => {
    if (ref.current) {
      setOpenFullList(false);
      const { clientWidth } = ref.current;
      const perCharacterPixels = Math.ceil(
        ref.current.scrollWidth / list.join('').length
      );
      let allowedListItemsCharactersPixels = 3 * perCharacterPixels;
      const sublist1EndIndex =
        list.findIndex(element => {
          allowedListItemsCharactersPixels +=
            element.length * perCharacterPixels;
          return allowedListItemsCharactersPixels > clientWidth;
        }) - 1;
      setSubList1(list.slice(0, sublist1EndIndex > 1 ? sublist1EndIndex : 1));
    }
  }, [list]);

  const [showExpandableButton, expandedList] = useMemo(() => {
    if (list.length - subList1.length > 0 && !openFullList) {
      return [true, []];
    }
    if (openFullList) {
      return [false, list.slice(subList1.length, list.length)];
    }
    return [false, []];
  }, [list, subList1.length, openFullList]);

  const subList1Content = useMemo(
    () => `
    ${subList1.join(', ')} ${openFullList ? ' ,' : ''}`,
    [openFullList, subList1]
  );

  const renderExpandableButton = useMemo(() => {
    if (showExpandableButton) {
      const labelButton = showMoreLabelWithCount(list.length - subList1.length);
      return (
        <Button
          onClick={() => setOpenFullList(!openFullList)}
          alignSelf="start"
        >
          {typeof labelButton === 'string' ? (
            <StyledText {...textProps} weight={600}>
              {labelButton}
            </StyledText>
          ) : (
            labelButton
          )}
        </Button>
      );
    }
  }, [
    list.length,
    openFullList,
    showExpandableButton,
    showMoreLabelWithCount,
    subList1.length,
    textProps
  ]);

  return (
    <Box
      flex
      direction={openFullList ? 'column' : 'row'}
      ref={ref}
      align="baseline"
    >
      <StyledText
        {...textProps}
        isItemOverflowingMaxLimit={
          subList1.length === 1 &&
          subList1Content.length > defaultListItemMaxCharLimit
        }
      >
        {label}
        {subList1Content}
        {renderExpandableButton}
      </StyledText>
      <Collapsible open={openFullList}>
        <Text {...textProps}>{expandedList.join(', ')}</Text>
      </Collapsible>
    </Box>
  );
};

export default HorizontalExpandableList;
