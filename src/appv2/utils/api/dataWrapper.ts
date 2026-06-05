/* eslint-disable no-underscore-dangle */
import { DataWrapper, StateObject } from 'src/types';

export const dataWrapperData = <T extends StateObject>(
  dataWrapper: DataWrapper<T>
) => dataWrapper?._data;

export const dataWrapperReference = <T extends StateObject>(
  dataWrapper: DataWrapper<T>
) => dataWrapper?.ref;

export const dataWrapperDataId = <T extends StateObject>(
  dataWrapper: DataWrapper<T>
) => dataWrapperData(dataWrapper)?.linearId?.id;
