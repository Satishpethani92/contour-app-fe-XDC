import React, { PropsWithChildren, forwardRef, Ref, MouseEvent } from 'react';
import { Link, LinkProps } from 'react-router-dom';
import { AnchorProps as ACProps } from '@contour/ui-templates/components';
import { StyledAnchor, AnchorProps } from './StyledAnchorLink';

type AnchorLinkProps = LinkProps & ACProps;

const Anchor = forwardRef(
  (
    { navigate, children, ...props }: PropsWithChildren<AnchorProps>,
    ref: Ref<typeof StyledAnchor>
  ) => (
    <StyledAnchor
      ref={ref}
      weight="normal"
      {...props}
      /* TODO: e is any? */
      onClick={(e: MouseEvent) => {
        e.preventDefault();
        navigate();
      }}
    >
      {children}
    </StyledAnchor>
  )
);

const AnchorLink = (props: PropsWithChildren<AnchorLinkProps>) => (
  <Link {...props} component={Anchor} />
);

AnchorLink.defaultProps = {
  underline: undefined
};

export default AnchorLink;
