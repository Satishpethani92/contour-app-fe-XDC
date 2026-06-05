import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

const SearchInput = props => {
  const { value, onChange, onSubmit, className, placeholder } = props;

  return (
    <Container
      data-testid="SearchInput-form"
      className={className}
      onSubmit={onSubmit}
    >
      <StyledInput
        data-testid="SearchInput-input"
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <StyledButton type="submit" data-testid="SearchInput-submitButton">
        <StyledSvg src="/assets/svgs/search.svg" />
      </StyledButton>
    </Container>
  );
};

const Container = styled.form`
  display: flex;
  align-items: center;
`;

const StyledSvg = styled(SVG)`
  color: #afafaf;
  height: 20px;
  width: 20px;
`;

const StyledInput = styled.input`
  border: none;
  flex-grow: 1;
  background-color: transparent;

  &:focus {
    outline: none !important;
    box-shadow: none !important;
    border: none !important;
  }
`;

const StyledButton = styled.button`
  width: 42px;
  height: 42px;
`;

export default SearchInput;
