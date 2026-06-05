import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import { colors } from '../../../../app/ui/components/Variables';

const Container = styled.form`
  display: flex;
  align-items: center;
  background: ${colors.fogGray};
  border: 1px solid ${colors.graniteGray};
  box-sizing: border-box;
  border-radius: 4px;
  width: 496px;
  height: 48px;
`;

const StyledSvg = styled(SVG)`
  color: ${colors.steelGray};
`;

const StyledInput = styled.input`
  border: none;
  flex-grow: 1;
  background-color: transparent;
  font-size: 16px !important;
  line-height: 24px;
  margin: 12px 16px 12px 0px;
  ::placeholder {
    color: ${colors.steelGray} !important;
  }

  &:focus {
    outline: none !important;
    box-shadow: none !important;
    border: none !important;
  }
`;

const StyledButton = styled.button`
  width: 48px;
  padding: 16px 12px 13px 19px;
`;
type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  placeholder: string;
};
const SearchInput = (props: SearchInputProps) => {
  const { value, onChange, onSubmit, placeholder } = props;

  return (
    <Container data-testid="SearchInput-form" onSubmit={onSubmit}>
      <StyledButton type="submit" data-testid="search-submit-button">
        <StyledSvg src="/assets/icons/search.svg" />
      </StyledButton>
      <StyledInput
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </Container>
  );
};

export default SearchInput;
