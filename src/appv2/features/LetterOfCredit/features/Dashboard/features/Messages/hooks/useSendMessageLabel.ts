import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { useAppI18nContext } from '../i18n';
import { CreateMessageFields, CreateMessageTemplateType } from '../redux';

const useSendMessageLabel = (
  formValue?: CreateMessageFields<CreateMessageTemplateType>
) => {
  const { maker, checker, approver } =
    useSelector(userBusinessActionSelector) || {};

  const t = useAppI18nContext();

  const requiresApproval = (maker || checker) && !approver;
  const skipApprovalBoolean = formValue?.skipApprovalProcess;

  const label = t('createMessageActionsBtn', {
    context: requiresApproval && !skipApprovalBoolean ? 'sendApproval' : 'send'
  });
  const toastLabel = t('sendMessageToast', {
    context:
      requiresApproval && !skipApprovalBoolean ? 'successApproval' : 'success'
  });

  return [label, toastLabel];
};

export default useSendMessageLabel;
