import { $expose } from 'Tools';
import { HttpBase } from 'src/appv2/services/http';
import * as HttpLoginServices from 'src/appv2/services/login';
import { baseURL } from './baseURL';
import {
  GuaranteeClaimServices,
  GuaranteeCommonServices,
  GuaranteeExtensionServices,
  GuaranteeIssuanceServices,
  UserManagementClientAuthServices,
  UserManagementUserRoleServices,
  UserManagementUserServices,
  HttpBillOfLadingServices,
  HttpDocumentService,
  HttpDpServices,
  HttpEssDocServices,
  HttpLcAmendmentServices,
  HttpLcAppServices,
  HttpLcViewServices,
  HttpP2PServices,
  HttpPaymentServices,
  HttpServices,
  HttpUserServices,
  SecuritySettingsServices,
  UserManagementAuditTrailServices,
  ApprovalProcessServices
} from './httpServices';

// For legacy purposes
// Newer API services should just go into appv2 accordingly
class HttpService extends HttpBase {
  [key: string]: any;

  attach(prototype: { [key: string]: any }) {
    for (const fn in prototype) {
      this[fn] = prototype[fn];
    }
  }
}
const httpService = new HttpService({ baseUrl: baseURL });

httpService.attach(HttpServices);
httpService.attach(HttpLcAppServices);
httpService.attach(HttpLcViewServices);
httpService.attach(HttpDpServices);
httpService.attach(HttpPaymentServices);
httpService.attach(HttpDocumentService);
httpService.attach(HttpUserServices);
httpService.attach(HttpEssDocServices);
httpService.attach(HttpP2PServices);
httpService.attach(HttpLcAmendmentServices);
httpService.attach(HttpBillOfLadingServices);
httpService.attach(HttpLoginServices);

httpService.attach(UserManagementUserServices);
httpService.attach(UserManagementUserRoleServices);
httpService.attach(UserManagementClientAuthServices);
httpService.attach(SecuritySettingsServices);
httpService.attach(UserManagementAuditTrailServices);

httpService.attach(GuaranteeClaimServices);
httpService.attach(GuaranteeCommonServices);
httpService.attach(GuaranteeExtensionServices);
httpService.attach(GuaranteeIssuanceServices);
httpService.attach(ApprovalProcessServices);

$expose('httpService', httpService);
export { httpService };
