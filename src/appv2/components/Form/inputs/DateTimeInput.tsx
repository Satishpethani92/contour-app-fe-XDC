import React, { useCallback, useContext, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Keyboard,
  Text,
  Calendar,
  MaskedInput,
  DropButton,
  FormContext
} from '@contour/ui-templates/components';
import { Calendar as CalendarIcon } from '@contour/ui-templates/icons';
import { StaticText } from './StaticText';
import { HiddenInput } from './HiddenInput';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import moment from 'moment-timezone';
import { isNotEmpty } from 'src/appv2/utils/validation';

type DateTimeDropContentProps = {
  name?: string;
  date: string;
  time: string;
  onClose: (date: string, time: string) => void;
  config?: any;
};

const DateTimeDropContent = ({
  date: initialDate,
  time: initialTime,
  onClose,
  config
}: DateTimeDropContentProps) => {
  const [date, setDate] = useState<string>();
  const [time, setTime] = useState<string>(initialTime);
  const close = () => onClose(date || initialDate, time || initialTime);

  return (
    <Box align="center">
      <Calendar
        animate={false}
        date={date || initialDate}
        onSelect={d =>
          setDate(formatDateTime(d as string, DateTimeFormat.ShortDate))
        }
        {...config?.calendarProps}
      />
      <Box flex={false} pad="medium" gap="medium">
        {/* @ts-expect-error - Keyboard component from @contour/ui-templates doesn't have proper React 18 types */}
        <Keyboard
          onEnter={(event: React.KeyboardEvent<HTMLElement>) => {
            event.preventDefault(); // so drop doesn't re-open
            close();
          }}
        >
          <MaskedInput
            mask={[
              {
                length: [1, 2],
                options: [
                  '01',
                  '02',
                  '03',
                  '04',
                  '05',
                  '06',
                  '07',
                  '08',
                  '09',
                  '10',
                  '11',
                  '12'
                ],
                regexp: /^1[1-2]$|^[0-9]$/,
                placeholder: 'hh'
              },
              { fixed: ':' },
              {
                length: 2,
                options: ['00', '15', '30', '45'],
                regexp: /^[0-5][0-9]$|^[0-9]$/,
                placeholder: 'mm'
              },
              { fixed: ' ' },
              {
                length: 2,
                options: ['AM', 'PM'],
                regexp: /^[ap]m$|^[AP]M$|^[aApP]$/,
                placeholder: 'ap'
              }
            ]}
            value={time || initialTime}
            onChange={event => setTime(event.target.value)}
          />
        </Keyboard>
        <Box flex={false}>
          <Button label="Done" onClick={close} />
        </Box>
      </Box>
    </Box>
  );
};

type DateTimeInputProps = {
  name?: string;
  placeholder?: string;
  onChange?: (dateTime: string) => void;
  defaultValue?: string;
  readOnly?: boolean;
  config?: any;
};

export const DateTimeInput: React.FC<DateTimeInputProps> = ({
  placeholder,
  defaultValue,
  onChange: onChangeProp,
  readOnly,
  name,
  config,
  ...props
}) => {
  const formContext = useContext(FormContext);
  const [value, setValue] = formContext.useFormInput(
    name,
    undefined,
    defaultValue
  ) as [string | undefined, (v: string) => void];
  const [open, setOpen] = useState<boolean>();

  const onClose = useCallback(
    (nextDate: string, nextTime: string) => {
      if (
        !nextDate ||
        !nextTime ||
        !moment(
          `${nextDate} ${nextTime}`,
          DateTimeFormat.ShortDateAndTime
        ).isValid()
      ) {
        setOpen(false);
        return;
      }

      const isTimeMeridiemSelected = isNotEmpty(nextTime.split(' ')[1]);
      const dateTimeString = `${nextDate} ${nextTime.trim()}${
        !isTimeMeridiemSelected ? ' AM' : ''
      }`.trim();
      setOpen(false);
      setTimeout(() => setOpen(undefined), 1);
      onChangeProp?.(dateTimeString);
      setValue(dateTimeString);
    },
    [onChangeProp, setValue]
  );

  const [date, time, timeMeridiem] = useMemo(
    () => value?.split(' ') || [],
    [value]
  );

  return readOnly ? (
    <StaticText
      value={`${date} ${time} ${timeMeridiem}`}
      {...props}
      format={v => formatDateTime(v, DateTimeFormat.ShortDateAndTime)}
    />
  ) : (
    <>
      <DropButton
        open={open}
        onClose={() => setOpen(false)}
        onOpen={() => setOpen(true)}
        dropContent={
          <DateTimeDropContent
            date={date ?? ''}
            time={time ? `${time} ${timeMeridiem}` : ''}
            onClose={(d, t) => {
              onClose(d, t);
            }}
            config={config}
          />
        }
      >
        <Box
          direction="row"
          pad="xsmall"
          justify="between"
          background="fogGrey"
        >
          <Text color={value ? undefined : 'dark-4'}>
            {date && time
              ? `${formatDateTime(
                  date,
                  DateTimeFormat.ShortDate
                )} ${time} ${timeMeridiem}`
              : placeholder ?? 'Please select'}
          </Text>
          <CalendarIcon color="steelGrey" />
        </Box>
      </DropButton>
      <HiddenInput name={name} value={value} />
    </>
  );
};
