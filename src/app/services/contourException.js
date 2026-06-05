import i18n from '../i18n';

import { Logger } from './log.service';

/**
 * @todo refactor the exception handler.
 * 403 is not violate authorization, not required to re-login.
 * 401 is the only status required re-login.
 */
class ContourException {
  parse = (serverResponse, status) => {
    if (!serverResponse || !serverResponse.kind) {
      Logger.warn('no server response');
      return this.$e();
    }

    if (status === 403) {
      Logger.warn('This is 403');
      if (serverResponse.kind === 'NoAccessRightException') {
        return this.$e(403, 'FE::NodeAdmin_NotPermitted');
      }
      return this.$e(403, 'Your token has expired, please login again');
    }

    switch (serverResponse.kind) {
      case 'BadCredentialsException':
        return this.$e(401, 'Invalid username or password');

      case 'InsufficientAuthenticationException':
        return this.$e(401, 'Insufficient authentication');

      case 'DraftNotFoundException':
        return this.$e(404, 'Draft not found');

      case 'StateNotFoundException':
        return this.$e(404, 'Status not found');

      case 'InvalidResetTokenException':
        return this.$e(404, 'Invalid token');

      case 'ResetTokenExpiredException':
        return this.$e(410, 'Expired token');

      case 'ContractRejection':
        return this.$e(500, 'Contract validation failure');

      case 'RPCException':
        return this.$e(404, serverResponse.message);

      default:
        return this.handleDefaultErrors(serverResponse, status);
    }
  };

  $e(error, message) {
    return {
      error: error || 500,
      message: message || 'Request Failed, Please contact your administrator'
    };
  }

  handleDefaultErrors(serverResponse, status) {
    let defaultResponse = {
      status: status || 500,
      error: status || 500,
      ...serverResponse
    };

    const msgId = defaultResponse?.msgId || null;

    if (
      msgId === null ||
      defaultResponse.message?.toLowerCase().includes('something went wrong')
    ) {
      defaultResponse.message = i18n.t('common.error.default', {
        id: defaultResponse.eid,
        timestamp: defaultResponse.timestamp
      });
      return defaultResponse;
    }

    switch (msgId) {
      case 'attachment.size.exceeds.limit':
        defaultResponse.message = i18n.t(
          'common.uploadFiles.sizeLimitExceeded'
        );
        break;
      case 'attachment.active.content.with.encryption':
        defaultResponse.message = i18n.t(
          'common.uploadFiles.fileWithPasswordProtected'
        );
        break;
      case 'attachment.active.content.with.attachment':
        defaultResponse.message = i18n.t(
          'common.uploadFiles.fileWithEmbeddedAttachments'
        );
        break;
      case 'attachment.active.content.with.javascript':
        defaultResponse.message = i18n.t(
          'common.uploadFiles.fileWithEmbeddedJavascript'
        );
        break;
      case 'role.businessAccess':
        defaultResponse.message = i18n.t('error.features.userRole.Create');
        break;
      case 'role.id':
        defaultResponse.message = i18n.t(
          'error.features.userRole.AlreadyAttached'
        );
        break;
      case 'messages.p2p.types.general.payload.recipientIdentities.empty':
        defaultResponse.message = i18n.t('error.features.noRecipientProvided');
        break;
      case 'saml.keystore.cannotload':
        defaultResponse.message = i18n.t('error.features.SAML');
        break;
      case 'saml.keystore.password.incorrect':
        defaultResponse.message = i18n.t('error.features.SAML.password');
        break;
      case 'AP.alreadyComplete':
        defaultResponse.message = i18n.t('error.features.AP.alreadyComplete');
        break;
      case 'AP.InProgress.NotFound':
        const wordArray = serverResponse.message.split(' ');
        const linearID = wordArray[wordArray.length - 1].replace('$', '');
        defaultResponse.message = i18n.t(
          'error.features.AP.InProgress.NotFound',
          {
            linearID: linearID
          }
        );
        break;
      case 'AP.InProgress.NotExist':
        defaultResponse.message = i18n.t(
          'error.features.AP.InProgress.NotExist'
        );
        break;
      case 'User.NoPermission':
        defaultResponse.message = i18n.t('error.features.User.NoPermission');
        break;
      case 'User.ApprovedAlready':
        defaultResponse.message = i18n.t('error.features.User.ApprovedAlready');
        break;
      case 'AP.Step.InProgress':
        defaultResponse.message = i18n.t('error.features.AP.Step.InProgress');
        break;
      case 'AP.InUse':
        defaultResponse.message = i18n.t('error.features.AP.InUse');
        break;
      case 'AP.InvalidDeleteStatus':
        defaultResponse.message = i18n.t(
          'error.features.AP.InvalidDeleteStatus'
        );
        break;
      case 'AP.InvalidActionStatus':
        defaultResponse.message = i18n.t(
          'error.features.AP.InvalidActionStatus'
        );
        break;
      case 'User.DuplicateAction':
        defaultResponse.message = i18n.t('error.features.User.DuplicateAction');
        break;
      case 'AP.Notfound':
        defaultResponse.message = i18n.t('error.features.AP.Notfound');
        break;
      case 'AP.Action.NotFound':
        defaultResponse.message = i18n.t('error.features.AP.Action.NotFound');
        break;
      case 'AP.Execution.Notfound':
        defaultResponse.message = i18n.t(
          'error.features.AP.Execution.Notfound'
        );
        break;
      case 'item.notfound':
        const wordArray1 = serverResponse.message.split(' ');
        const userId = wordArray1[wordArray1.length - 1];
        defaultResponse.message = i18n.t('error.features.user.notfound', {
          userId: userId
        });
        break;
      default:
        defaultResponse.message = i18n.t('common.error.default', {
          id: defaultResponse.eid,
          timestamp: defaultResponse.timestamp
        });
        break;
    }

    return defaultResponse;
  }
}

const contourException = new ContourException();
export { contourException };
