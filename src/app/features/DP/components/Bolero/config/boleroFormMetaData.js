import { BOLERO_FORM_STATUS } from '../../../../../constant/Bolero';
import BoleroUtils from '../boleroUtils';

export const boleroFormMetaData = {
  name: 'boleroForm',
  properties: [
    {
      name: 'detail',
      component: 'SimpleFieldSet',
      properties: [
        {
          name: 'bolero',
          label: 'common.label.boleroEBL',
          component: 'BoleroSelect',
          col: 8,
          placeholder:
            'features.DP.components.Bolero.config.boleroFormMetaData.placeholder.selectBoleroDocument',
          disableHighlight: true,
          inputPermissions: [
            {
              status: BOLERO_FORM_STATUS.DP_SELECT_BOLERO,
              role: 'beneficiary'
            },
            {
              status: BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT,
              role: 'beneficiary'
            }
          ]
        },
        {
          component: 'BoleroManagementLink',
          col: 4,
          invisible: [
            { status: BOLERO_FORM_STATUS.DP_VIEW },
            { status: BOLERO_FORM_STATUS.BOL_ACTIVE },
            { status: BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER },
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDERED },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST }
          ]
        },

        {
          name: 'transferType',
          label: 'common.label.transferType',
          component: 'BoleroTransferType',
          col: 8,
          disableHighlight: true,
          inputPermissions: [],
          invisible: []
        },
        {
          col: 4
        },

        {
          name: 'documentOriginRID',
          label: 'features.DP.components.Bolero.label.RID',
          component: 'Input',
          col: 4,
          disableHighlight: true,
          inputPermissions: []
        },
        {
          name: 'generalID',
          label: 'features.DP.components.Bolero.label.generalRID',
          component: 'Input',
          col: 4,
          disableHighlight: true,
          inputPermissions: []
        },
        {
          col: 4
        },

        {
          name: 'bblStatus',
          label: 'features.DP.components.Bolero.label.boleroStatus',
          component: 'BaseSelect',
          col: 4,
          placeholder: '',
          disableHighlight: true,
          inputPermissions: [],
          options: [
            {
              value: BOLERO_FORM_STATUS.BOL_ACTIVE,
              label: BoleroUtils.bblStatusToI18nKeyMap(
                BOLERO_FORM_STATUS.BOL_ACTIVE
              )
            },
            {
              value: BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER,
              label: BoleroUtils.bblStatusToI18nKeyMap(
                BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER
              )
            },
            {
              value: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST,
              label: BoleroUtils.bblStatusToI18nKeyMap(
                BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST
              )
            },
            {
              value: BOLERO_FORM_STATUS.BOL_SURRENDERED,
              label: BoleroUtils.bblStatusToI18nKeyMap(
                BOLERO_FORM_STATUS.BOL_SURRENDERED
              )
            },
            {
              value: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST,
              label: BoleroUtils.bblStatusToI18nKeyMap(
                BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST
              )
            },
            {
              value: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST,
              label: BoleroUtils.bblStatusToI18nKeyMap(
                BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST
              )
            }
          ]
        },
        {
          name: 'consigneeRID',
          label: 'features.DP.components.Bolero.label.consigneeRID',
          component: 'Input',
          col: 4,
          placeholder: '-',
          disableHighlight: true,
          inputPermissions: []
        },
        {
          col: 4
        },

        {
          name: 'originatorRID',
          label: 'features.DP.components.Bolero.label.originatorRID',
          component: 'Input',
          col: 4,
          placeholder: '-',
          disableHighlight: true,
          inputPermissions: []
        },
        {
          name: 'shipperRID',
          label: 'features.DP.components.Bolero.label.shipperRID',
          component: 'Input',
          col: 4,
          placeholder: '-',
          disableHighlight: true,
          inputPermissions: []
        },
        {
          col: 4
        },

        {
          name: 'holderRID',
          label: 'features.DP.components.Bolero.label.holderRID',
          component: 'Input',
          col: 4,
          placeholder: '-',
          disableHighlight: true,
          inputPermissions: []
        },
        {
          name: 'toOrderRID',
          label: 'features.DP.components.Bolero.label.toOrderParty',
          component: 'Input',
          col: 4,
          placeholder: '-',
          inputPermissions: []
        },
        {
          col: 4
        },

        {
          name: 'attachments',
          label: 'features.DP.components.Bolero.label.supplementaryMaterial',
          component: 'FileReview',
          col: 8,
          disableHighlight: true,
          inputPermissions: []
        },
        {
          col: 4
        },

        {
          name: 'surrenderInstructionsToCarrier',
          label: 'features.DP.components.Bolero.label.surrenderInstruction',
          component: 'TextArea',
          col: 8,
          inputPermissions: [
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT }
          ],
          invisible: [
            { status: BOLERO_FORM_STATUS.DP_VIEW },
            { status: BOLERO_FORM_STATUS.DP_HOLDER_VIEW },
            { status: BOLERO_FORM_STATUS.DP_SELECT_BOLERO },
            { status: BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT },
            { status: BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT },

            { status: BOLERO_FORM_STATUS.BOL_ACTIVE },

            { status: BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER },
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST },

            { status: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST }
          ]
        },
        {
          name: 'switchToPaperInstructionsToCarrier',
          label:
            'features.DP.components.Bolero.label.switchToPaperInstructions',
          component: 'TextArea',
          col: 8,
          inputPermissions: [
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT }
          ],
          invisible: [
            { status: BOLERO_FORM_STATUS.DP_VIEW },
            { status: BOLERO_FORM_STATUS.DP_HOLDER_VIEW },
            { status: BOLERO_FORM_STATUS.DP_SELECT_BOLERO },
            { status: BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT },
            { status: BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT },

            { status: BOLERO_FORM_STATUS.BOL_ACTIVE },

            { status: BOLERO_FORM_STATUS.BOL_SURRENDERED },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST },

            { status: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST }
          ]
        },
        {
          component: null,
          col: 4,
          invisible: [
            { status: BOLERO_FORM_STATUS.DP_VIEW },
            { status: BOLERO_FORM_STATUS.DP_HOLDER_VIEW },
            { status: BOLERO_FORM_STATUS.DP_SELECT_BOLERO },
            { status: BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT },
            { status: BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT },

            { status: BOLERO_FORM_STATUS.BOL_ACTIVE },
            { status: BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDERED },
            { status: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER },

            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST }
          ]
        },

        {
          name: 'nextTransferType',
          label: 'features.DP.components.Bolero.label.newTransferType',
          component: 'BoleroNextTransferType',
          col: 12,
          inputPermissions: [
            { status: BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT },
            { status: BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT }
          ],
          invisible: [
            { status: BOLERO_FORM_STATUS.DP_VIEW },
            { status: BOLERO_FORM_STATUS.DP_HOLDER_VIEW },
            { status: BOLERO_FORM_STATUS.DP_SELECT_BOLERO },
            { status: BOLERO_FORM_STATUS.BOL_ACTIVE },
            { status: BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER },
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDERED },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_NAMED_HOLDER_TO_ORDER },
            { status: BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_INPUT },
            { status: BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST },
            { status: BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST }
          ]
        }
      ]
    }
  ]
};
