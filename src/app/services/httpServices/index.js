import * as HttpBillOfLadingServices from './services/billOfLading';
import * as HttpDocumentService from './services/document';
import * as HttpDpServices from './services/dp';
import * as HttpEssDocServices from './services/essdocs';
import * as GuaranteeClaimServices from './services/guarantee/claim';
import * as GuaranteeCommonServices from './services/guarantee/common';
import * as GuaranteeExtensionServices from './services/guarantee/extension';
import * as GuaranteeIssuanceServices from './services/guarantee/issuance';
import * as HttpLcAmendmentServices from './services/lc.amendment';
import * as HttpLcAppServices from './services/lc.application';
import * as HttpLcViewServices from './services/lc.view';
import * as HttpServices from './services/main';
import * as HttpP2PServices from './services/p2p';
import * as HttpPaymentServices from './services/payment';
import * as SecuritySettingsServices from './services/securitySettings';
import * as HttpUserServices from './services/user';
import * as UserManagementAuditTrailServices from './services/user-management/auditTrail';
import * as UserManagementClientAuthServices from './services/user-management/clientAuth';
import * as UserManagementUserServices from './services/user-management/user';
import * as UserManagementUserRoleServices from './services/user-management/userRole';

import * as ApprovalProcessServices from './services/approvalProcess';

export { HttpLcViewServices };
export { HttpLcAppServices };
export { HttpServices };
export { HttpDpServices };
export { HttpDocumentService };
export { HttpPaymentServices };
export { HttpUserServices };
export { HttpEssDocServices };
export { HttpP2PServices };
export { HttpLcAmendmentServices };
export { HttpBillOfLadingServices };

export { UserManagementUserServices };
export { UserManagementUserRoleServices };
export { UserManagementClientAuthServices };
export { SecuritySettingsServices };
export { UserManagementAuditTrailServices };
export { ApprovalProcessServices };

export {
  GuaranteeClaimServices,
  GuaranteeCommonServices,
  GuaranteeExtensionServices,
  GuaranteeIssuanceServices
};

export { HttpBase } from './http';
export { attach } from './tools/decorator';
