import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  DataWrapper,
  LOCApplicationState,
  Nullable,
  StatePropertiesObject
} from 'src/types';
import { stateByLinearIdSelector } from '../../../redux';
import { flowDataSelector, locAppSelector } from '../redux';

type UseLinearState = {
  linearId: Nullable<string>;
  linearState: Nullable<DataWrapper<StatePropertiesObject>>;
  cancelState: Nullable<DataWrapper<LOCApplicationState>>;
};

export default (): UseLinearState => {
  const linearId = useParams<{ linearId?: string }>().linearId;
  const linearState = useSelector(stateByLinearIdSelector(linearId));
  const locApp = useSelector(locAppSelector);
  const { flowCancel } = useSelector(flowDataSelector) || {};

  const cancelState = useMemo(
    () => (flowCancel ? locApp : undefined),
    [flowCancel, locApp]
  );

  return useMemo(
    () => ({
      linearId,
      linearState,
      cancelState
    }),
    [cancelState, linearId, linearState]
  );
};
