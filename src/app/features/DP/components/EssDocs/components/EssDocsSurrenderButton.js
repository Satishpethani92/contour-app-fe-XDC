import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import FormLink from '../../../../../components/Form/common/FormLink';
import { ESS_DOCS_FORM_STATUS } from '../../../../../constant/EssDocs';

import { EssDocsFormContext } from './EssDocsForm';

const EssDocsSurrenderButton = props => {
  const { disabled } = props;
  const { t } = useTranslation();
  const { updateFormStatus } = useContext(EssDocsFormContext);

  return (
    <StyledFormLink
      type="button"
      onClick={() =>
        updateFormStatus(ESS_DOCS_FORM_STATUS.essDocs_surrender_input)
      }
      disabled={disabled}
    >
      {t('common.button.surrender')}
    </StyledFormLink>
  );
};

const StyledFormLink = styled(FormLink)`
  margin-top: 21px;
  visibility: ${props => props.disabled && 'hidden'};
`;

export default EssDocsSurrenderButton;
