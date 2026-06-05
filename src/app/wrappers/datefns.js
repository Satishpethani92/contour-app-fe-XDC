import { parse } from 'date-fns';
import { default as _addDays } from 'date-fns/addDays';
import { default as _format } from 'date-fns/format';
import moment from 'moment-timezone';
import { datify } from 'Tools';

export function format(date, format) {
  const formatifiedDate = _format(datify(date), format);
  return formatifiedDate;
}

export function addDays(date, days) {
  return _addDays(datify(date), days);
}

export function convertTimeToUTC(time) {
  const date = new Date(time);
  const utcDate = new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds()
  );

  return utcDate;
}

export const dateStringToLocalDateTime = (
  dateInString,
  dateFormat = 'yyyy-MM-dd'
) => {
  return dateInString ? parse(dateInString, dateFormat, new Date()) : null;
};

export const dateTimeToDateString = date => format(date, 'yyyy-MM-dd');

export const dateTimeToLocalTimestamp = date => {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
};

export const localTimestampToLocalDateTime = timestamp => {
  if (!timestamp) {
    return null;
  }
  const utcDate = new Date(timestamp);
  return new Date(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth(),
    utcDate.getUTCDate()
  );
};

/**
 * return date in provided timezone
 * @param timestamp: in ms
 * @param timezoneOffset: formatted offset "+HH:MM", "-HH:MM", or timezone id "Asia/Hong_Kong", default value "+00:00"
 * @param dateFormat
 */
export const timestampToDateStringWithTimezone = (
  timestamp,
  timezoneOffset,
  dateFormat = 'yyyy-MM-dd'
) => {
  let timezoneOffsetValue = timezoneOffset ?? '+00:00';
  if (timezoneOffsetValue === 'Z') {
    timezoneOffsetValue = '+00:00';
  }
  const myTimezoneOffset = new Date().toString().match(/([-+][0-9]+)\s/)[1]; // it returns "+HHMM", "-HHMM"
  const myTimezoneOffsetInMinutes =
    parseInt(myTimezoneOffset.substring(0, 3)) * 60 +
    parseInt(myTimezoneOffset.substring(3));

  let targetTimezoneOffsetInMinutes;
  if (/^[+-]\d{2}:\d{2}$/.test(timezoneOffsetValue)) {
    targetTimezoneOffsetInMinutes =
      parseInt(timezoneOffsetValue.substring(0, 3)) * 60 +
      parseInt(timezoneOffsetValue.substring(4)); // "+08:00" return 480
  } else {
    targetTimezoneOffsetInMinutes = -moment.tz
      .zone(timezoneOffsetValue)
      .utcOffset(timestamp); // "Asia/Hong_Kong" return -480, so add a "-" in front of it.
  }

  return format(
    timestamp +
      (targetTimezoneOffsetInMinutes - myTimezoneOffsetInMinutes) * 60 * 1000,
    dateFormat
  );
};
