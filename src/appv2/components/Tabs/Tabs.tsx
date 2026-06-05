import React, { useEffect, useMemo, useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { OneTabs as OT, OneTabsProps as OTProps } from '@contour/ui-templates';

const HASH = '#';

type TabsProps = OTProps;

const Tabs = ({ activeIndex: activeIndexProp, items, ...props }: TabsProps) => {
  const { location, push } = useHistory();

  const activeIndex = useMemo(
    () =>
      location.hash.replace(HASH, '') || activeIndexProp || items?.[0].index,
    [activeIndexProp, items, location.hash]
  );

  const route = useCallback(
    (index?: string | number) => {
      index && push(`${HASH}${index}`);
    },
    [push]
  );

  // TODO: Tabs should trigger onActive on first render.
  useEffect(() => {
    route(activeIndex);
  }, [activeIndex, route]);

  return (
    <OT
      alignControls="start"
      justify="start"
      activeIndex={activeIndex}
      onActive={route}
      items={items}
      {...props}
    />
  );
};

export default Tabs;
