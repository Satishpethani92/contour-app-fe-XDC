import React, { memo, useMemo } from 'react';
import { Text } from '@contour/ui-templates/components';
import { AuditLogEvent, AuditLogEventType } from 'src/types';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { objectValues } from 'src/appv2/utils/object';
import Menu from 'src/appv2/components/Menu';
import { useAppI18nContext } from '../i18n';
import AuditLogEventsOptionMultiple from './AuditLogEventsOptionMultiple';
import {
  AuditLogEventI18nMap,
  auditLogRequestActionSelector,
  setEventsFilter
} from '../redux';

type SectionHeaderProps = {
  title: string;
};
const SectionHeader = memo(({ title }: SectionHeaderProps) => {
  return (
    <Text size="small" weight={400}>
      {title}
    </Text>
  );
});

const AuditLogEventsFilter = () => {
  const events = useSelector(auditLogRequestActionSelector);

  const mt = useAppI18nContext();

  const [dispatch] = useAppDispatch();

  const filterLabel = useMemo(() => {
    if (
      events.length === 0 ||
      events.length === objectValues(AuditLogEvent).length
    ) {
      return mt('events');
    }
    return events.length > 1
      ? `${mt(AuditLogEventI18nMap[events[0]])} +${events.length - 1}`
      : mt(AuditLogEventI18nMap[events[0]]);
  }, [mt, events]);

  const renderCheckBox = useMemo(
    () => (event: AuditLogEventType) => {
      return (
        <AuditLogEventsOptionMultiple
          option={mt(AuditLogEventI18nMap[event])}
          isChecked={events.includes(event)}
        />
      );
    },
    [mt, events]
  );

  const onChangeSelected = (value: AuditLogEventType) => {
    const selected = [...events];
    if (selected.includes(value)) {
      selected.splice(selected.indexOf(value), 1);
    } else {
      selected.push(value);
    }
    dispatch(setEventsFilter(selected));
  };

  return (
    <Menu
      label={filterLabel}
      dropProps={{
        align: { top: 'bottom', right: 'right' },
        elevation: 'medium'
      }}
      items={[
        {
          label: <SectionHeader title={mt('events:user')} />,
          disabled: true
        },
        {
          label: renderCheckBox(AuditLogEvent.LOGIN),
          onClick: () => onChangeSelected(AuditLogEvent.LOGIN),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.LOGOUT),
          onClick: () => onChangeSelected(AuditLogEvent.LOGOUT),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.EDIT_ROLES),
          onClick: () => onChangeSelected(AuditLogEvent.EDIT_ROLES),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.ADMIN_CREATE_USER),
          onClick: () => onChangeSelected(AuditLogEvent.ADMIN_CREATE_USER),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.ADMIN_EDIT_USER),
          onClick: () => onChangeSelected(AuditLogEvent.ADMIN_EDIT_USER),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.FORGOT_PASSWORD),
          onClick: () => onChangeSelected(AuditLogEvent.FORGOT_PASSWORD),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.RESET_PASSWORD),
          onClick: () => onChangeSelected(AuditLogEvent.RESET_PASSWORD),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.CHANGE_PASSWORD),
          onClick: () => onChangeSelected(AuditLogEvent.CHANGE_PASSWORD),
          close: false
        },
        {
          label: <SectionHeader title={mt('events:security')} />,
          disabled: true
        },
        {
          label: renderCheckBox(AuditLogEvent.ENABLE_MFA),
          onClick: () => onChangeSelected(AuditLogEvent.ENABLE_MFA),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.DISABLE_MFA),
          onClick: () => onChangeSelected(AuditLogEvent.DISABLE_MFA),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.ACTIVATE_MFA),
          onClick: () => onChangeSelected(AuditLogEvent.ACTIVATE_MFA),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.ADMIN_RESET_MFA),
          onClick: () => onChangeSelected(AuditLogEvent.ADMIN_RESET_MFA),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.ENABLE_SAML),
          onClick: () => onChangeSelected(AuditLogEvent.ENABLE_SAML),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.DISABLE_SAML),
          onClick: () => onChangeSelected(AuditLogEvent.DISABLE_SAML),
          close: false
        },
        {
          label: renderCheckBox(AuditLogEvent.UPDATE_SAML),
          onClick: () => onChangeSelected(AuditLogEvent.UPDATE_SAML),
          close: false
        },
        {
          label: <Text>{mt('reset')}</Text>,
          onClick: () => {
            dispatch(setEventsFilter(objectValues(AuditLogEvent)));
          },
          disabled: objectValues(AuditLogEvent).length === events.length,
          close: false
        }
      ]}
    />
  );
};

export default AuditLogEventsFilter;
