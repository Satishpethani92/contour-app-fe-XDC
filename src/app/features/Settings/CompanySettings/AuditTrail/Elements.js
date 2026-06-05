import styled from 'styled-components';

import SearchInput from '../../../../components/Common/SearchInput';

export const ListButton = styled.div`
  position: absolute;
  right: 20%;
  bottom: 50px;
`;

export const InputCheckbox = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  label {
    cursor: pointer;
  }
  input {
    cursor: pointer;
    height: auto !important;
    margin: 0 10px 0 0;
  }
`;

export const DatePickerInput = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding-left: 15px;
  z-index: 1;

  svg {
    cursor: pointer;
  }
  input {
    height: 40px;
    padding: 0 15px;
    border: none;
    outline: none;
    flex: 1;
    color: #808080;
    &:focus {
      outline: none !important;
      box-shadow: none !important;
    }
  }
`;

export const DatePickerContainer = styled.div`
  .react-datepicker__navigation--previous {
    left: 0px;
  }
  .react-datepicker__navigation--next {
    right: 0px;
  }
`;

export const ModalContainer = styled.div`
  width: 516px;
  left: 0;
  top: 0;
  position: absolute;
  height: 100%;
  color: #4a4a4a;
  padding: 0;
  background: white;
`;

export const ModalWrap = styled.div`
  padding: 48px 20%;
  margin: 0 auto;
`;

export const CloseIconButton = styled.button`
  position: absolute;
  right: 24px;
  top: 24px;
`;

export const Title = styled.div`
  h2 {
    margin-bottom: 32px;
  }
`;

export const FieldContainer = styled.div`
  position: relative;
  margin-bottom: 24px;
`;

export const Label = styled.label`
  padding: 8px 0;
  display: block;
  color: #858585;
  font-size: 12px;
`;

export const TagContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  padding: 0 50px;
  min-height: 32px;
  margin-bottom: 20px;
`;

export const Tag = styled.div`
  display: flex;
  padding: 8px 12px;
  background-color: rgb(238, 246, 252);
  border-radius: 5px;
  margin-right: 10px;
  align-items: center;
  span {
    display: block;
    padding-right: 10px;
    font-weight: 500;
  }
  svg {
    cursor: pointer;
    fill: #afafaf;
  }
`;

export const IconFilter = styled.span`
  background: #444;
  padding: 8px;
  display: block;
  border-radius: 4px;
  position: relative;
  width: 42px;
  height: 42px;
  margin-left: 12px;
  cursor: pointer;
  svg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
`;

export const ListHeader = styled.div`
  display: flex;
  justify-content: center;
  height: 90px;
  padding: 24px;
  position: relative;
`;

export const StyledSearchInput = styled(SearchInput)`
  flex-basis: 400px;
  padding-left: 16px;
  border-radius: 8px;
  background-color: #f8f8f8;
`;
