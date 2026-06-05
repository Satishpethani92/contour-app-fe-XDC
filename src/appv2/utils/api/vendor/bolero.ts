import { BoleroErrorMap } from 'src/types';

export function hasBoleroError<
  T extends {
    boleroProps: { sentDate?: number; requestMessageStatus: string };
  } = {
    boleroProps: { sentDate?: number; requestMessageStatus: string };
  }
>(latestState: T) {
  if (!latestState || !latestState.boleroProps) {
    return BoleroErrorMap.NONE;
  }

  const { boleroProps } = latestState;
  const date = new Date();
  const nowTimestamp = date.getTime();

  if (
    boleroProps.sentDate &&
    nowTimestamp - boleroProps.sentDate > 15 * 60 * 1000 &&
    boleroProps.requestMessageStatus === 'Unknown'
  ) {
    return BoleroErrorMap.TIMEDOUT;
  }
  if (boleroProps.requestMessageStatus === 'Rejected') {
    return BoleroErrorMap.OTHER;
  }
  return BoleroErrorMap.NONE;
}

export default hasBoleroError;
