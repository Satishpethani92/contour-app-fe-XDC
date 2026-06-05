import { useSelector } from 'react-redux';
import { userRoleMapSelector } from 'src/appv2/modules/user';

const useUserRoleListForUser = user => {
  const userRoleMap = useSelector(userRoleMapSelector);
  return (user?.activeRoleIds || [])
    .map(id => userRoleMap.get(id))
    .filter(value => value); // in case of unmatched super admin role
};

export default useUserRoleListForUser;
