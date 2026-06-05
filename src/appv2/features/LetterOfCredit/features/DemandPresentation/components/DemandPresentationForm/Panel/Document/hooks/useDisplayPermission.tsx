import { useSelector } from 'react-redux';
import { getDPInfoSelector } from '../../../../../redux';

const useDisplayPermission = () => {
  const { myRoles, flowState } = useSelector(getDPInfoSelector) || {};
  return myRoles.applicant ? flowState.released : true;
};

export default useDisplayPermission;
