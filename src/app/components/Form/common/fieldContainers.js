import styled, { css } from 'styled-components';

import { GridColumn } from '../../Grid';

export const GridFieldContainer = styled(GridColumn)`
  ${props =>
    props.hasError &&
    css`
      input.lc-form-input,
      textarea.lc-form-input,
      .lc-form-input .react-select__control,
      .date-picker-enabled,
      .lc-upload,
      .react-datepicker-wrapper .react-datepicker__input-container input {
        border-color: #ff2c00 !important;
      }

      input[type='radio'] {
        position: relative;
        &::after {
          content: '';
          display: inline-block;
          border: 1px solid #f26363;
          border-radius: 50%;
          height: 13px;
          width: 13px;
          position: absolute;
          top: 0;
        }
      }
    `}

  ${props =>
    props.highlight &&
    !props.hasError &&
    css`
      input.lc-form-input,
      textarea.lc-form-input,
      .lc-form-input .react-select__control,
      .date-picker-enabled,
      .lc-upload,
      .react-datepicker-wrapper .react-datepicker__input-container input {
        border-color: #f1871b !important;
      }
    `}
`;

export const SimpleFieldContainer = styled.div`
  ${props =>
    props.hasError &&
    css`
      input.lc-form-input,
      textarea.lc-form-input,
      .lc-form-input .react-select__control,
      .date-picker-enabled,
      .lc-upload,
      .react-datepicker-wrapper .react-datepicker__input-container input {
        border-color: #ff2c00 !important;
      }

      input[type='radio'] {
        &::after {
          content: '';
          display: inline-block;
          border: 1px solid #f26363;
          border-radius: 50%;
          height: 13px;
          width: 13px;
        }
      }
    `}

  ${props =>
    props.highlight &&
    !props.hasError &&
    css`
      input.lc-form-input,
      textarea.lc-form-input,
      .lc-form-input .react-select__control,
      .date-picker-enabled,
      .lc-upload,
      .react-datepicker-wrapper .react-datepicker__input-container input {
        border-color: #f1871b !important;
      }
    `}
`;
