import { useSelector } from 'react-redux';
import { userRoleMapSelector } from 'src/appv2/modules/user';

const useUserRoleIdToRoleNameConvert = userIdList => {
  const userRoleMap = useSelector(userRoleMapSelector);
  return (userIdList || [])
    .map(id => userRoleMap.get(id))
    .filter(value => value); // in case of unmatched super admin role
};
export default useUserRoleIdToRoleNameConvert;
