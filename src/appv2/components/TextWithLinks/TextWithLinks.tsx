import React from 'react';
import { TFunction } from 'i18next';
import { Trans } from 'react-i18next';
import { LinkProps } from 'react-router-dom';
import { Text, TextExtendedProps } from '@contour/ui-templates/components';
import { useAppI18nContext } from 'src/appv2/i18n';
import AnchorLink from '../AnchorLink';

// @todo use `TransProp` instead.
type TextWithLinksProps = TextExtendedProps & {
  link1?: LinkProps['to'];
  link2?: LinkProps['to'];
  i18nKey: string;
  context?: string;
};

const TextWithLinks = ({
  i18nKey,
  context,
  link1,
  link2,
  ...rest
}: TextWithLinksProps) => {
  let t: TFunction | undefined = useAppI18nContext();

  // TODO: temp suppress i18n instance undefined.
  // Do not pass in TFunction to fallback to I18Context.
  // Will remove once fixed.
  try {
    t(i18nKey, { context });
  } catch {
    t = undefined;
  }

  return (
    <Text {...rest}>
      <Trans i18nKey={i18nKey} context={context} t={t}>
        Message Start
        {link1 ? (
          <AnchorLink to={link1} color="brand" underline>
            Redirect To Link1
          </AnchorLink>
        ) : (
          <></>
        )}
        {link2 ? (
          <AnchorLink to={link2} color="brand" underline>
            Redirect To Link2
          </AnchorLink>
        ) : (
          <></>
        )}
        Message End
      </Trans>
    </Text>
  );
};

export default TextWithLinks;
