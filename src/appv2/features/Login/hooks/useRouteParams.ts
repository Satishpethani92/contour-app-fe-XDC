import { useCallback, useMemo } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import useQuery, { QueryKey } from 'src/appv2/hooks/useQuery';
import {
  isValid,
  RegexValidationPattern
} from 'src/appv2/utils/validation/regex';

export { ValidationPattern } from 'src/appv2/utils/validation/regex';

export const useToken = (pattern: RegexValidationPattern) => {
  const { token } = useParams<{ token: string }>();
  return {
    value: token,
    valid: isValid(pattern, token)
  };
};

export const useEmail = (pattern: RegexValidationPattern) => {
  const [searchQuery] = useQuery(QueryKey.email);
  const decodedEmail = decodeURIComponent(searchQuery ?? '');
  return {
    value: decodedEmail,
    valid: isValid(pattern, decodedEmail)
  };
};

export const useRouteHref = () => {
  const { replace } = useHistory();
  const [href] = useQuery(QueryKey.href);

  const goUrl = useCallback(() => {
    href && replace(atob(href));
  }, [href, replace]);

  return useMemo(() => (href ? goUrl : undefined), [goUrl, href]);
};

export const useSamlError = () => {
  const [msgId] = useQuery(QueryKey.msgId);

  return useMemo(() => msgId === 'saml.auth.error', [msgId]);
};

export const useSessionExpired = () => {
  const [msgId] = useQuery(QueryKey.msgId);

  return useMemo(() => msgId === 'session.expired', [msgId]);
};
