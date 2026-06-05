import { $expose } from 'Tools';

class ApprovalProcessService {
  constructor() {
    this.approvalProcessList = [
      {
        approvalProcessId: '8a9a6b83-31e2-4de8-b79a-3436b966c227',
        productAccess: 'DC_IMPORT',
        approvalProcessName: 'Test flow',
        minAmount: 0.0,
        maxAmount: 2000.0,
        steps: [
          {
            stepId: 'c0e6ca0a-f176-4ae0-8743-51d43fc987cb',
            level: 1,
            minApprovals: 1,
            roles: [
              '464338e5-1894-43cd-a84e-e9aee4d11a1b',
              '7090c312-7e78-4930-940d-cdb5adbab213'
            ]
          },
          {
            stepId: '4b343494-7f1a-492b-954c-e37a81e12775',
            level: 2,
            minApprovals: 1,
            roles: ['7090c312-7e78-4930-940d-cdb5adbab213']
          }
        ],
        createdBy: '7ed6dd27-5b0c-4f5a-9f9b-f98e9574f915',
        validatedBy: null,
        default: false
      },
      {
        approvalProcessId: '00000000-0000-0000-0000-000000000001',
        productAccess: 'DC_IMPORT',
        approvalProcessName: 'Default Approval Process - Import',
        minAmount: 0.0,
        maxAmount: 99999999999999999.0,
        steps: [
          {
            stepId: '00000000-0000-0000-0001-000000000001',
            level: 1,
            minApprovals: 1,
            roles: ['7090c312-7e78-4930-940d-cdb5adbab213']
          },
          {
            stepId: '00000000-0000-0000-0001-000000000002',
            level: 2,
            minApprovals: 1,
            roles: ['7090c312-7e78-4930-940d-cdb5adbab213']
          },
          {
            stepId: '00000000-0000-0000-0001-000000000003',
            level: 3,
            minApprovals: 1,
            roles: ['7090c312-7e78-4930-940d-cdb5adbab213']
          }
        ],
        createdBy: '606104ea-78cd-43ba-963e-d86ca84c224e',
        validatedBy: null,
        default: true
      },
      {
        approvalProcessId: '00000000-0000-0000-0000-000000000002',
        productAccess: 'DC_EXPORT',
        approvalProcessName: 'Default Approval Process - Export',
        minAmount: 0.0,
        maxAmount: 99999999999999999.0,
        steps: [
          {
            stepId: '00000000-0000-0000-0002-000000000001',
            level: 1,
            minApprovals: 1,
            roles: [
              '7090c312-7e78-4930-940d-cdb5adbab213',
              '7090c312-7e78-4930-940d-cdb5adbab213'
            ]
          },
          {
            stepId: '00000000-0000-0000-0002-000000000002',
            level: 2,
            minApprovals: 1,
            roles: ['7090c312-7e78-4930-940d-cdb5adbab213']
          },
          {
            stepId: '00000000-0000-0000-0002-000000000003',
            level: 3,
            minApprovals: 1,
            roles: ['7090c312-7e78-4930-940d-cdb5adbab213']
          }
        ],
        createdBy: '7090c312-7e78-4930-940d-cdb5adbab213',
        validatedBy: null,
        default: true
      }
    ];
  }

  createApprovalProcess(payload) {}

  getAllApprovalProcess(productAccessType) {
    const filteredApprovalProcessList = this.approvalProcessList.filter(
      ap => ap.productAccess === productAccessType
    );
    return filteredApprovalProcessList;
  }

  getApprovalProcessDataById(id) {
    const filteredApprovalProcess = this.approvalProcessList.filter(
      ap => ap.approvalProcessId === id
    );
    return filteredApprovalProcess[0];
  }
}

const approvalProcessService = new ApprovalProcessService();
$expose('approvalProcessService', approvalProcessService);
export { approvalProcessService };
