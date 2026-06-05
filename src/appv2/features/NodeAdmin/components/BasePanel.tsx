import React, { useMemo, PropsWithChildren } from 'react';
import Panel, { PanelButton } from 'src/appv2/components/Panel';
import { useAppI18nContext } from 'src/appv2/i18n';

type BasePanelProps = {
  title: string;
  action?: {
    edit: boolean;
    disabled: boolean;
    onEdit: (edit: boolean) => void;
    onCancel: () => void;
  };
  approver?: boolean;
};

const BasePanel = ({
  title,
  action,
  approver,
  children
}: PropsWithChildren<BasePanelProps>) => {
  const mt = useAppI18nContext();

  const Action = useMemo(() => {
    if (action) {
      const { edit, disabled, onEdit, onCancel } = action;

      return (
        <PanelButton
          label={mt(edit ? 'cancel' : 'configure')}
          disabled={disabled}
          onClick={() => {
            onEdit(!edit);
            edit && onCancel();
          }}
        />
      );
    }

    return undefined;
  }, [action, mt]);

  return (
    <Panel
      title={title}
      titleRight={Action}
      containerProps={{
        pad: 'large',
        gap: 'large',
        ...(approver && { background: 'iceBlue' })
      }}
    >
      {children}
    </Panel>
  );
};

BasePanel.defaultProps = {
  action: undefined,
  approver: undefined
};

export default BasePanel;
