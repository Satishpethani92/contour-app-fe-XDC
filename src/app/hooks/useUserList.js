import { useMemo } from 'react';
import { userManagementService } from 'src/app/services/userManagement.service';
import { usePromise } from 'src/app/hooks/usePromise';

export const useUserList = () => {
  const [{ data, isLoading }] = usePromise(userManagementService.getAllUsers);
  return [data ?? [], isLoading];
};

export const useUserMap = () => {
  const [data, isLoading] = useUserList();
  const userMap = useMemo(
    () => new Map(data.map(it => [it.scopedId, it])),
    [data]
  );
  return [userMap, isLoading];
};
