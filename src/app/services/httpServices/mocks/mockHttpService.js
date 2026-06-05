import {
  currentUser,
  listClaims,
  listGuarantees,
  listUserRoles
} from './responses';

const responseWithTimeout =
  timeout =>
  (response, isError = false) =>
    new Promise((resolve, reject) =>
      setTimeout(isError ? reject : resolve, timeout, response)
    );

const responseWith = responseWithTimeout(500);

const MockHttpService = {
  getAllBNTypes: () =>
    responseWith({
      self: {
        party:
          'CN=Apex Fabric, OU=atom dev Testing, O=Apex Fabric, L=Hong Kong, C=HK',
        membershipMetadata: {
          role: 'CORPORATE',
          displayName: 'Apex Fabric',
          isBank: false,
          enableGuarantee: true,
          enableLC: true
        }
      },
      others: [
        {
          party:
            'CN=Billion Design Co. Ltd., OU=atom dev Testing, O=Billion Design Co. Ltd., L=Hong Kong, C=HK',
          membershipMetadata: {
            role: 'CORPORATE',
            displayName: 'Billion Design Co. Ltd.',
            isBank: false,
            enableGuarantee: true,
            enableLC: true
          }
        },
        {
          party:
            'CN=Asia Best Bank, OU=atom dev Testing, O=Asia Best Bank, L=Hong Kong, C=HK',
          membershipMetadata: {
            role: 'BANK',
            displayName: 'Asia Best Bank',
            isBank: true,
            enableGuarantee: true,
            enableLC: true
          }
        },
        {
          party:
            'CN=Big Bank, OU=atom dev Testing, O=Big Bank, L=Hong Kong, C=HK',
          membershipMetadata: {
            role: 'BANK',
            displayName: 'Big Bank',
            isBank: true,
            enableGuarantee: true,
            enableLC: true
          }
        }
      ]
    }),

  getAllUserRoles: () => responseWith(listUserRoles),
  getUserInfo: () => responseWith(currentUser),

  listGuarantees: () => responseWith({ content: listGuarantees }),
  getGuaranteeByLinearId: id =>
    responseWith(listGuarantees.find(g => g._data.linearId.id === id)),
  getGuaranteeByRef: ref =>
    responseWith(listGuarantees.find(g => g.ref === ref)),
  uploadAttachment: () => responseWith({ hash: 'some-hash' }),
  downloadAttachment: file => responseWith(),

  createDraft: payload =>
    responseWith({ guaranteeState: listGuarantees[0]._data }),
  createGuarantee: payload => responseWith({}),
  endorseGuarantee: (ref, payload) => responseWith({}),
  returnGuaranteeToApplicantByBeneficiary: (ref, payload) => responseWith({}),
  returnGuaranteeToApplicantByIssuingBank: (ref, payload) => responseWith({}),
  issueGuarantee: (ref, payload) => responseWith({}),
  adviseGuarantee: (ref, payload) => responseWith({}),
  rejectGuaranteeAdvisoryByAdvisingBank: (ref, payload) => responseWith({}),

  acceptGuaranteeExtensionByApplicant: (ref, payload) => responseWith({}),
  rejectGuaranteeExtensionByApplicant: (ref, payload) => responseWith({}),
  requestGuaranteeExtension: (ref, payload) => responseWith({}),
  acceptGuaranteeExtensionByIssuingBank: (ref, payload) => responseWith({}),
  rejectGuaranteeExtensionByIssuingBank: (ref, payload) => responseWith({}),

  listClaimsByGuaranteeId: id => responseWith({ content: listClaims }),
  createClaim: payload => responseWith({}),
  resubmitClaim: (ref, payload) => responseWith({}),
  adviseClaim: (ref, payload) => responseWith({}),
  returnClaimByAdvisingBank: (ref, payload) => responseWith({}),
  settleClaim: (ref, payload) => responseWith({}),
  returnClaimByIssuingBank: (ref, payload) => responseWith({})
};

export default MockHttpService;
