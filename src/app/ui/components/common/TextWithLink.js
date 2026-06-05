import React from 'react';
import { Trans } from 'react-i18next';

import { Link } from '../styled/Links';

const TextWithLink = ({ i18nKey, to, onClick, theme }) => (
  <Trans i18nKey={i18nKey}>
    Message Start
    <Link onClick={onClick} to={to} theme={theme}>
      Redirect To
    </Link>{' '}
    Message End
  </Trans>
);

export default TextWithLink;
