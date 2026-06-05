import { endOfDay, startOfDay } from 'date-fns';
import React, { useCallback, useReducer, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { getAllCurrentIdentityUsers } from 'src/appv2/services';

import Select from '../../../../../components/Common/Select';
import { AUDIT_TRAIL_ACTION_LIST } from '../../../../../constant/AuditTrail';
import useOnClickOutside from '../../../../../hooks/useOnClickOutside';
import { usePromise } from '../../../../../hooks/usePromise';
import { format } from '../../../../../wrappers/datefns';
import CompanySettingsButton from '../../components/CompanySettingsButton';
import {
  CloseIconButton,
  DatePickerContainer,
  DatePickerInput,
  FieldContainer,
  InputCheckbox,
  Label,
  ListButton,
  ModalContainer,
  ModalWrap,
  Title
} from '../Elements';
import {
  getI18nKeyFromAuditTrailAction,
  initialQueryParamsForm
} from '../utils';

const AuditTrailModal = ({ queryParams, onSubmit, onCancel }) => {
  const { t } = useTranslation();
  const [queryParamsForm, dispatch] = useReducer(
    queryParamsFormReducer,
    queryParams
  );
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [{ data: userList = [] }] = usePromise(fetchActiveUserList());

  const datePickerRef = useRef(null);
  const handleDatePickerBlur = useCallback(() => {
    if (isCalendarOpen) {
      setIsCalendarOpen(false);
      dispatch(updateDateRangeQueryParam(null, null));
    }
  }, [isCalendarOpen]);
  useOnClickOutside(datePickerRef, handleDatePickerBlur);

  const allActions = AUDIT_TRAIL_ACTION_LIST.map(action => ({
    value: action,
    label: t(getI18nKeyFromAuditTrailAction(action))
  }));

  const formattedDateTimeValue =
    queryParamsForm.fromDate && queryParamsForm.toDate
      ? `${format(new Date(queryParamsForm.fromDate), 'yy/MM/dd')} - ${format(
          new Date(queryParamsForm.toDate),
          'yy/MM/dd'
        )}`
      : '';

  const handleSubmit = e => {
    e.preventDefault();
    onSubmit(queryParamsForm);
  };

  const updateDateRange = dateRange => {
    const [fromDate, toDate] = dateRange;
    dispatch(
      updateDateRangeQueryParam(
        fromDate && startOfDay(fromDate),
        toDate && endOfDay(toDate)
      )
    );

    if (fromDate && toDate) {
      setIsCalendarOpen(false);
    }
  };

  const resetForm = () => {
    dispatch(resetQueryParams());
    setIsCalendarOpen(false);
  };

  return (
    <ModalContainer>
      <ModalWrap>
        <Title>
          <CloseIconButton data-testid="close" onClick={onCancel}>
            <SVG src="/assets/svgs/close.svg" className="icon ion-close" />
          </CloseIconButton>
          <h2 className="modal-title px-16">
            {t(
              'features.UserManagement.AuditTrail.components.AuditTrailModal.title.filter'
            )}
          </h2>
        </Title>
        <form onSubmit={handleSubmit}>
          <FieldContainer ref={datePickerRef}>
            <Label>{t('common.label.dateTime')}</Label>
            <DatePickerInput onClick={() => setIsCalendarOpen(true)}>
              <SVG
                src="/assets/svgs/calendar_a.svg"
                onClick={() => setIsCalendarOpen(true)}
              />
              <input
                value={formattedDateTimeValue}
                onFocus={() => setIsCalendarOpen(true)}
                readOnly
              />
            </DatePickerInput>
            {isCalendarOpen && (
              <DatePicker
                selected={new Date()}
                onChange={updateDateRange}
                startDate={queryParamsForm.fromDate}
                endDate={queryParamsForm.toDate}
                maxDate={new Date()}
                selectsRange
                inline
                calendarContainer={DatePickerContainer}
              />
            )}
          </FieldContainer>
          <FieldContainer>
            <Label className="is-text-xs">{t('common.label.user')}</Label>
            <Select
              options={userList}
              value={queryParamsForm.users}
              onChange={value => dispatch(updateQueryParam('users', value))}
              isMulti
            />
          </FieldContainer>
          <FieldContainer>
            <Label>{t('common.label.action')}</Label>
            <Select
              options={allActions}
              value={queryParamsForm.actions}
              onChange={value => dispatch(updateQueryParam('actions', value))}
              isClearable={false}
              isMulti
            />
          </FieldContainer>
          <FieldContainer>
            <Label>{t('common.label.status')}</Label>
            <InputCheckbox>
              <input
                id="success-checkbox"
                type="checkbox"
                checked={queryParamsForm.success}
                onChange={e => {
                  dispatch(updateQueryParam('success', e.target.checked));
                  dispatch(updateQueryParam('fail', false));
                }}
              />
              <label htmlFor="success-checkbox">
                {t(
                  'features.UserManagement.AuditTrail.AuditTrailStatus.label.success'
                )}
              </label>
            </InputCheckbox>

            <InputCheckbox>
              <input
                id="fail-checkbox"
                type="checkbox"
                checked={queryParamsForm.fail}
                onChange={e => {
                  dispatch(updateQueryParam('fail', e.target.checked));
                  dispatch(updateQueryParam('success', false));
                }}
              />
              <label htmlFor="fail-checkbox">
                {t(
                  'features.UserManagement.AuditTrail.AuditTrailStatus.label.failed'
                )}
              </label>
            </InputCheckbox>
          </FieldContainer>

          <ListButton>
            <CompanySettingsButton
              type="button"
              data-testid="resetFilter"
              onClick={resetForm}
              secondary
            >
              {t('common.button.reset')}
            </CompanySettingsButton>
            <CompanySettingsButton type="submit" data-testid="applyFilter">
              {t('common.button.apply')}
            </CompanySettingsButton>
          </ListButton>
        </form>
      </ModalWrap>
    </ModalContainer>
  );
};

const fetchActiveUserList = () => async () =>
  (await getAllCurrentIdentityUsers())
    .filter(user => user.status?.active && !user.pendingOnboarding)
    .map(user => ({
      value: user.email,
      label: user.email
    }));

/**
 * Reducer and action creators for query params form
 */

const queryParamsFormReducer = (state, action) => {
  switch (action.type) {
    case 'update':
      return {
        ...state,
        [action.key]: action.value
      };
    case 'updateDateRange':
      return {
        ...state,
        fromDate: action.fromDate,
        toDate: action.toDate
      };
    case 'reset':
      return initialQueryParamsForm;
    default:
      throw new Error();
  }
};

const updateQueryParam = (key, value) => ({ type: 'update', key, value });
const updateDateRangeQueryParam = (fromDate, toDate) => ({
  type: 'updateDateRange',
  fromDate,
  toDate
});
const resetQueryParams = () => ({ type: 'reset' });

export default AuditTrailModal;
