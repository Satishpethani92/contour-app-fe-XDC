import moment, { DurationInputArg2, Moment } from 'moment-timezone';
import { TFunction } from 'react-i18next';
import { Values } from 'src/types';
import { VALIDATION_REGEX } from './validation';
import { Optional } from './optional';

/**
 * @description
 *
 * Only format according to moment accepted string
 * https://momentjs.com/docs/#/displaying/format/
 *
 * And custom string below
 * Use [{{ApplicationTimeZoneFormat}}] to use the custom formatting
 */
export const DateTimeFormat = {
  LongDate: 'MMM DD, YYYY',
  LongDateShortTime: 'MMM DD, YYYY, hh:mm A',
  LongDateShortTimeWithGMT: 'MMM DD, YYYY, hh:mm A [GMT]',
  ShortDate: 'YYYY-MM-DD',
  ShortTime: 'hh:mm A',
  ShortDateAndTime: 'YYYY-MM-DD hh:mm A',
  ShortTimeWithGMT: 'hh:mm A [GMT]',
  ExportDateTime: 'DD-MM-YYYY_hh-mm',
  ShortDayMonth: 'MMM D',
  LongDateWithShortDay: 'MMM D, YYYY'
} as const;

const I18nDayKeys = {
  '0': 'zeroDay',
  '-1': 'oneMinusDay',
  '+1': 'onePlusDay'
} as const;

export type DateTimeFormatType = Values<typeof DateTimeFormat>;

export const TimeZoneFormat = {
  GMT: 'GMT'
} as const;

export type ApplicationTimeZoneFormat = Values<typeof TimeZoneFormat>;

const timezoneFormatter: {
  [key in ApplicationTimeZoneFormat]: (data?: moment.Moment) => string;
} = {
  GMT: (data?: moment.Moment) =>
    moment(data)
      .format('Z')
      .replace(/([+-])0*([1-9]?[0-9]):[0-9]{2}/, '[GMT$1$2]')
};

export const formatDateTime = (
  datetime?: Date | string | number | null,
  format: DateTimeFormatType = DateTimeFormat.LongDateShortTime,
  timezoneOffset?: string
) => {
  let localDatetime = datetime ?? moment();
  let localFormat: DateTimeFormatType | string = format;

  if (timezoneOffset) {
    localDatetime = moment(localDatetime).tz(timezoneOffset);
  }
  const zone = Object.keys(timezoneFormatter).find(tz =>
    localFormat.match(new RegExp(`\\[${tz}\\]`))
  ) as ApplicationTimeZoneFormat | null;

  if (zone && localDatetime) {
    localFormat = localFormat.replace(
      new RegExp(
        `\\[${zone.replace(/\[/g, '\\[').replace(/\]/g, '\\]')}\\]`,
        'g'
      ),
      timezoneFormatter[zone](
        timezoneOffset ? (localDatetime as moment.Moment) : undefined
      )
    );
  }

  return moment(localDatetime).format(localFormat);
};

export const toIsoString = (
  datetime?: string | number | null,
  change?: string,
  unit?: DurationInputArg2
) => {
  const localDatetime = datetime ?? Date.now();
  const matches = change?.match(/^([-+]{1})(\d+)$/);
  const changeDatetime = matches
    ? matches[1] === '+'
      ? moment(localDatetime).add(matches[2], unit)
      : moment(localDatetime).subtract(matches[2], unit)
    : moment(localDatetime);
  return changeDatetime.toISOString();
};

/** @todo utilize strict mode parsing for better robustness */
export const toIsoFromFormat = (
  datetime: string,
  format: DateTimeFormatType = DateTimeFormat.ShortDate
) => moment(datetime, format).toISOString();

export const toIsoStringFromFormat = (
  datetime?: string,
  format: DateTimeFormatType = DateTimeFormat.ShortDate
) => {
  if (!datetime) return;
  return moment(datetime, format, true).toISOString();
};

export const getAppDateTime = (datetime?: string | number | null) => {
  // From momentjs docs, moment().isSame() should be avoided
  const isSameDate = datetime ? moment().isSame(datetime, 'day') : true;

  return formatDateTime(
    datetime,
    isSameDate
      ? DateTimeFormat.LongDateShortTimeWithGMT
      : DateTimeFormat.ShortTimeWithGMT
  );
};

export const dateTimeToTimestamp = (datetime?: string): number => {
  return moment(datetime).valueOf();
};

export const startOfDay = (datetime?: string | number): string => {
  return moment(datetime).startOf('day').toISOString();
};

export const endOfDay = (datetime?: string | number): string => {
  return moment(datetime).endOf('day').toISOString();
};

export const isDate1AfterDate2 = (
  date1?: string | number,
  date2?: string | number,
  precision?: moment.unitOfTime.StartOf
): boolean => {
  return moment(date1).isAfter(date2, precision);
};

/**
 * @description Get the UTC formatted date
 * For days in week the string is translated in the current language: 'Today', 'Yesterday'...
 * i18n key for the day of the week : 'zeroDay', 'oneMinusDay'.
 * For other days (Months, year) the date string is formatted and returned.
 * */

export const getFormattedUtcDateFromToday = (
  datetime: Date | number,
  t: TFunction,
  tOptions: { key: string }
) => {
  const currentDateTime = moment.utc();
  const dateTimeInUtc = moment.utc(datetime);

  if (currentDateTime.isSame(dateTimeInUtc, 'day'))
    return t(tOptions.key, { context: I18nDayKeys['0'] });
  if (currentDateTime.add(-1, 'days').isSame(dateTimeInUtc, 'day'))
    return t(tOptions.key, { context: I18nDayKeys['-1'] });
  if (currentDateTime.isSame(dateTimeInUtc, 'year'))
    return formatDateTime(
      dateTimeInUtc.toString(),
      DateTimeFormat.ShortDayMonth
    );
  return formatDateTime(
    dateTimeInUtc.toString(),
    DateTimeFormat.LongDateWithShortDay
  );
};

export const getSystemTimeZone = () => moment().format('ZZ');

export const getOffsetTimeZoneStringFromTimezone = (
  timezone: string,
  instant: moment.Moment
) => {
  //If timezone is an empty string we use browser timezone
  const tz = Optional.ofNullable(timezone)
    .filter(s => s.length > 0)
    .orElseCompute(moment.tz.guess);
  return '(GMT' + instant.tz(tz).format('Z') + ') ' + timezone;
};

export const getDefaultSystemTimeZone = moment.tz.guess;

export const getListOfTimeZones = () => {
  return moment.tz.names();
};

export const getZoneFromTimeZone = (timezone?: string) => {
  return timezone?.split(') ')[1];
};

export const getTimeStampWithTimeZone = (
  dateTime: string,
  timezone?: string
) => {
  if (!timezone) return null;
  const dateTimeWithTimeZone = moment
    .tz(dateTime, DateTimeFormat.ShortDateAndTime, timezone)
    .format();
  return dateTimeToTimestamp(dateTimeWithTimeZone);
};

export const isDateFormatted = (date?: any) => {
  if (!date) return false;
  return !VALIDATION_REGEX.DATE_FORMATTED.test(date);
};

/**
 * return date in provided timezone
 * @param epochMillis: in ms
 * @param timezone: formatted offset "+HH:MM", "-HH:MM", or timezone id "Asia/Hong_Kong", default value "+00:00"
 * @param dateFormat
 */
export const formatTimeStampWithTimezone = (
  epochMillis: number,
  timezone: string,
  dateFormat: string = DateTimeFormat.ShortDateAndTime
): string => {
  const parseOffset = (offsetString: string): number => {
    const hours = parseInt(offsetString.substring(0, 3));
    const minutes = parseInt(offsetString.substring(4));
    return Math.sign(hours) * (Math.abs(hours) * 60 + minutes);
  };

  let timezoneValue = timezone ?? '+00:00';
  if (timezoneValue === 'Z') {
    timezoneValue = '+00:00';
  }
  let timezoneOffsetInMinutes;
  if (/^[+-]\d{2}:\d{2}$/.test(timezoneValue)) {
    timezoneOffsetInMinutes = parseOffset(timezoneValue);
  } else {
    timezoneOffsetInMinutes = -(
      moment.tz.zone(timezoneValue)?.utcOffset(epochMillis) ?? 0
    );
  }
  return moment(epochMillis + timezoneOffsetInMinutes * 60 * 1000)
    .utc()
    .format(dateFormat);
};

export const momentToUnixEpochMillis = (m: moment.Moment): number => {
  return m.unix() * 1000;
};
