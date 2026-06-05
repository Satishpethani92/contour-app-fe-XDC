import React from 'react';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { FormContext } from './Form';
import Panel, { PanelProps } from 'src/appv2/components/Panel';
import {
  mapFieldToPanel,
  panelReceived,
  panelRemoved,
  fieldPanelMappingSelector
} from './redux';
import { FORM_PANEL_ID_PREPEND } from './utils';

type PanelMappingOptions = { ignore?: boolean; fieldName?: string };

const Context = createContext<{
  panelId?: string;
  readOnly?: boolean;
  usePanelMapping: (options?: PanelMappingOptions) => void;
}>({
  usePanelMapping() {
    // No-op - Field component used in simple form without FormPanel
    // This is expected behavior for forms like login that don't need panel navigation
  }
});

export const usePanelContext = () => useContext(Context);

export type FormPanelProps = PanelProps & {
  readOnly?: boolean;
};

const generateFormPanelId = () => {
  return `${FORM_PANEL_ID_PREPEND}${Math.floor(Math.random() * 100000)}`;
};

const isOutOfViewport = (panel: HTMLElement, container: HTMLElement) => {
  const panelBounding = panel.getBoundingClientRect();
  const containerBounding = container.getBoundingClientRect();

  // Account for panel padding of `large`.
  const top = panelBounding.top + 32 > containerBounding.bottom;
  const bottom = panelBounding.bottom + 32 < containerBounding.top;

  return top || bottom;
};

const FormPanel = ({
  readOnly,
  title,
  children,
  ...panelProps
}: FormPanelProps) => {
  const { noSpy, container: containerId } = useContext(FormContext);
  const [dispatch] = useAppDispatch();
  const panelId = useRef(generateFormPanelId());
  const panelHeight = useRef(0);
  const [visible, setVisible] = useState(true);

  const panelContext = useMemo(
    () => ({
      readOnly,
      panelId: panelId.current,
      usePanelMapping(options?: PanelMappingOptions) {
        const [d] = useAppDispatch();
        const currentMapping = useSelector(fieldPanelMappingSelector);
        const panelFieldName = options?.fieldName;
        const ignoreMapping = options?.ignore;
        useEffect(() => {
          !noSpy &&
            !ignoreMapping &&
            panelFieldName &&
            panelId.current &&
            currentMapping[panelFieldName] !== panelId.current &&
            d(
              mapFieldToPanel({
                fieldName: panelFieldName,
                panelId: panelId.current
              })
            );
        }, [currentMapping, d, ignoreMapping, panelFieldName]);
      }
    }),
    [noSpy, readOnly]
  );

  useEffect(() => {
    const id = panelId.current;
    !noSpy &&
      dispatch(
        panelReceived({
          id,
          order: 0,
          title: title ?? '',
          errorFields: []
        })
      );
    return () => {
      dispatch(panelRemoved(id));
    };
  }, [dispatch, noSpy, title]);

  useLayoutEffect(() => {
    const container = containerId
      ? document.getElementById(containerId)
      : undefined;
    const panel = document.getElementById(panelId.current);

    const handler = () => {
      if (panel && container) {
        panelHeight.current = panel.clientHeight;
        const isOut = isOutOfViewport(panel, container);
        setVisible(!isOut);
      } else {
        setVisible(true);
      }
    };

    // Initialise panel visibility.
    handler();

    container?.addEventListener('scroll', handler, { passive: true });
    return () => {
      container?.removeEventListener('scroll', handler);
    };
  }, [containerId]);

  return (
    <Panel
      id={panelId.current}
      title={title}
      containerProps={{
        pad: 'large',
        gap: 'large',
        height: !visible ? `${panelHeight.current}px` : undefined
      }}
      {...panelProps}
    >
      <Context.Provider value={panelContext}>
        {(visible ? children : undefined) as React.ReactNode}
      </Context.Provider>
    </Panel>
  );
};

export default FormPanel;
