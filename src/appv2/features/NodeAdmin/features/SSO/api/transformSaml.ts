import { SAMLMetadata, SAMLStatus } from 'src/types';
import { objectValues } from 'src/appv2/utils/object';
import {
  SSORequest,
  SSOStateSamlRequest,
  SSORequestType
} from '../redux/common';

// eslint-disable-next-line import/prefer-default-export
export const responseToState = ([samlStatus, samlMetadata]: [
  SAMLStatus,
  SAMLMetadata
]): SSOStateSamlRequest => {
  const responseAction = samlStatus.action as SSORequestType;
  const isRequest = objectValues(SSORequest).includes(responseAction);
  return {
    saml: samlStatus,
    metadata: samlMetadata,
    request: isRequest ? responseAction : null
  };
};
