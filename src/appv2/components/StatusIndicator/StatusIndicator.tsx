import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  OneStatusIndicator,
  OneStatusIndicatorProps
} from '@contour/ui-templates';
import { objectEntries } from 'src/appv2/utils/object';
import {
  ActiveStates,
  ActiveStatesValue
} from 'src/appv2/utils/status/activeStates';
import {
  EnabledStates,
  EnabledStatesValue
} from 'src/appv2/utils/status/enabledStates';

export type StatusIndicatorType = 'active' | 'enabled';

type OneStatusIndicatorStates = OneStatusIndicatorProps['states'];

const statusIndicatorList: {
  [x in StatusIndicatorType]: OneStatusIndicatorStates;
} = {
  active: {
    [ActiveStatesValue.active]: {
      text: 'common.label.active',
      color: 'activeGreen'
    },
    [ActiveStatesValue.inactive]: {
      text: 'common.label.inactive',
      color: 'errorRed'
    },
    [ActiveStatesValue.pending]: {
      text: 'common.label.pendingOnboarding',
      color: 'graniteGrey'
    },
    [ActiveStatesValue.suspended]: {
      text: 'common.label.suspended',
      color: 'errorRed'
    }
  },
  enabled: {
    [EnabledStatesValue.enabled]: {
      text: 'common.label.enabled',
      color: 'activeGreen'
    },
    [EnabledStatesValue.disabled]: {
      text: 'common.label.disabled',
      color: 'errorRed'
    }
  }
};

type StatusIndicatorProps = {
  type: StatusIndicatorType;
  state:
    | ActiveStates
    | EnabledStates
    | ActiveStates['state']
    | EnabledStates['state'];
};

const StatusIndicator = ({ state: stateProp, type }: StatusIndicatorProps) => {
  const { t } = useTranslation();

  const states = useMemo(
    () =>
      objectEntries(statusIndicatorList[type]).reduce((accu, [key, value]) => {
        accu[key] = { ...value, text: t(value.text) };
        return accu;
      }, {} as OneStatusIndicatorStates),
    [t, type]
  );

  const state = useMemo(
    () => (typeof stateProp === 'object' ? stateProp.state : stateProp),
    [stateProp]
  );

  return state !== ActiveStatesValue.none ? (
    <OneStatusIndicator state={state} states={states} />
  ) : null;
};

export default StatusIndicator;
