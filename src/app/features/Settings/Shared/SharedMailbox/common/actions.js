import {
  getToasterMessageForVerifyChange,
  getToasterMessageForInitiateChange
} from '../templates/messages';

import { submitUserRequest, approveRequest, rejectRequest } from './requests';

export const onConfirmChange = (
  setIsLoading,
  requestParams,
  setRefresh,
  refresh,
  t,
  requestType,
  setError
) => {
  return async isApproved => {
    let authorizeRequest = isApproved ? approveRequest : rejectRequest;
    setIsLoading(true);
    try {
      await authorizeRequest(requestParams);
      getToasterMessageForVerifyChange(t, isApproved, requestType);
      setRefresh(!refresh);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };
};

export const onDeleteEmail = (
  setIsLoading,
  requestParams,
  setRefresh,
  refresh,
  setError,
  t
) => {
  return async () => {
    setIsLoading(true);
    try {
      await submitUserRequest(requestParams);
      getToasterMessageForInitiateChange(t);
      setRefresh(!refresh);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };
};

export const onChangeEmail = async (
  setIsLoading,
  requestParams,
  setRefresh,
  refresh,
  t,
  setError,
  setIsEditing
) => {
  try {
    setIsLoading(true);
    await submitUserRequest(requestParams);
    setRefresh(!refresh);
    getToasterMessageForInitiateChange(t);
  } catch {
    setError(true);
  } finally {
    setIsEditing(false);
    setIsLoading(false);
  }
};
