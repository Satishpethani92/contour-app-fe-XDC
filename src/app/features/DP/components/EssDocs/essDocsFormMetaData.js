import { ESS_DOCS_FORM_STATUS } from '../../../../constant/EssDocs';
import { USER_ROLE } from '../../../../../appv2/constant/User';

export const essDocsFormMetaData = {
  name: 'essDocsForm',
  properties: [
    {
      name: 'detail',
      component: 'GridFieldSet',
      properties: [
        {
          name: 'eSetId',
          label: 'common.label.eSet',
          component: 'ESetSelect',
          col: 6,
          inputPermissions: [
            {
              status: ESS_DOCS_FORM_STATUS.essDocs_select,
              role: USER_ROLE.beneficiary
            },
            {
              status: ESS_DOCS_FORM_STATUS.essDocs_view,
              role: USER_ROLE.beneficiary
            },
            {
              status: ESS_DOCS_FORM_STATUS.essDocs_transfer,
              role: USER_ROLE.beneficiary
            },
            {
              status:
                ESS_DOCS_FORM_STATUS.essDocs_transfer_draft_view_with_select,
              role: USER_ROLE.beneficiary
            }
          ]
        },
        {
          col: 6
        },
        {
          name: 'status',
          label: 'common.label.status',
          component: 'EssDocsStatus',
          col: 6,
          invisible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_select },
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView }
          ]
        },
        {
          name: 'status',
          label: 'common.label.status',
          component: 'EssDocsStatus',
          col: 4,
          visible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView }
          ]
        },
        {
          component: 'EssDocsSurrenderButton',
          col: 2,
          visible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView }
          ]
        },
        {
          name: 'documentList',
          label: 'common.label.eSetDocuments',
          component: 'EssDocsDocumentList',
          col: 12,
          invisible: [{ status: ESS_DOCS_FORM_STATUS.essDocs_select }]
        },
        {
          name: 'nextTransferType',
          label: 'common.label.transferType',
          component: 'EssDocsTransferTypeInput',
          col: 12,
          inputPermissions: [{ status: ESS_DOCS_FORM_STATUS.essDocs_transfer }],
          invisible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_view },
            { status: ESS_DOCS_FORM_STATUS.essDocs_select },
            { status: ESS_DOCS_FORM_STATUS.essDocs_return },
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView },
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_input }
          ]
        },
        {
          name: 'currentTransferType',
          label: 'common.label.transferType',
          component: 'EssDocsTransferTypeView',
          col: 12,
          invisible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_select },
            { status: ESS_DOCS_FORM_STATUS.essDocs_transfer },
            {
              status:
                ESS_DOCS_FORM_STATUS.essDocs_transfer_draft_view_with_select
            }
          ]
        },
        {
          name: 'returnReason',
          label: 'common.label.returnWithReason',
          component: 'TextArea',
          col: 12,
          inputPermissions: [{ status: ESS_DOCS_FORM_STATUS.essDocs_return }],
          invisible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_view },
            { status: ESS_DOCS_FORM_STATUS.essDocs_select },
            { status: ESS_DOCS_FORM_STATUS.essDocs_transfer },
            {
              status:
                ESS_DOCS_FORM_STATUS.essDocs_transfer_draft_view_with_select
            },
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView },
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_input }
          ]
        },
        {
          name: 'surrenderInstructions',
          component: 'EssDocsSurrenderInstructionsInput',
          col: 12,
          inputPermissions: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_input }
          ],
          invisible: [
            { status: ESS_DOCS_FORM_STATUS.essDocs_view },
            { status: ESS_DOCS_FORM_STATUS.essDocs_select },
            { status: ESS_DOCS_FORM_STATUS.essDocs_transfer },
            {
              status:
                ESS_DOCS_FORM_STATUS.essDocs_transfer_draft_view_with_select
            },
            { status: ESS_DOCS_FORM_STATUS.essDocs_return },
            { status: ESS_DOCS_FORM_STATUS.essDocs_surrender_actionView }
          ]
        }
      ]
    }
  ]
};
