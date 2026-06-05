import FormPanel, { FormPanelProps } from './FormPanel';

import React from 'react';
import ExpandableNestedTable from '../ExpandableNestedTable';
import { ExpandableNestedTableColumn } from '../ExpandableNestedTable/ExpandableNestedTable';

type FormActivityLogsProps<T, E> = Pick<
  FormPanelProps,
  'title' | 'description'
> & {
  activityLogs: T[];
  logTableColumns: ExpandableNestedTableColumn<T, E>[];
  isRowExpandable?: (row: T) => boolean;
  rowExpandableContent?: (row: T) => React.ReactNode;
  showExpandableIcon?: boolean;
};

const FormActivityLogs = <T, E>({
  activityLogs,
  logTableColumns,
  isRowExpandable,
  showExpandableIcon,
  rowExpandableContent,
  ...formPanelProps
}: FormActivityLogsProps<T, E>) => {
  return (
    <FormPanel
      containerProps={{
        background: 'transparent',
        border: 'top',
        pad: { top: 'large' }
      }}
      contentProps={{ background: 'white', round: 'xxsmall' }}
      {...formPanelProps}
    >
      <ExpandableNestedTable
        data={activityLogs}
        columns={logTableColumns}
        isRowExpandable={isRowExpandable}
        showExpandableIcon={showExpandableIcon}
        rowExpandableContent={rowExpandableContent}
      />
    </FormPanel>
  );
};

export default FormActivityLogs;
