import { $expose } from 'Tools';
class Enum {
  constructor() {
    this.enum = {
      TRANSPORT_DOCUMENT_BOLERO: 'Bolero electronic bill of lading',
      TRANSPORT_DOCUMENT_ESSDOCS: 'essDOCS electronic bill of lading',
      TRANSPORT_DOCUMENT_OTHER: 'Others, please specify',
      CONTOUR: 'Contour',
      CONTOUR_BOLERO: 'Contour and Bolero',
      ESSDOCS: 'essDocs',

      '[APPLICABLE_RULES]UCP_LATEST_VERSION':
        'pipes.enum.applicableRulesOptions.option.latestVersionUCP',
      '[APPLICABLE_RULES]EUCP_LATEST_VERSION':
        'pipes.enum.applicableRulesOptions.option.latestVersionEUCP',
      '[APPLICABLE_RULES]OTHER':
        'pipes.enum.applicableRulesOptions.option.other',
      UCP_LATEST_VERSION:
        'pipes.enum.applicableRulesOptions.option.latestVersionUCP',
      EUCP_LATEST_VERSION:
        'pipes.enum.applicableRulesOptions.option.latestVersionEUCP',
      OTHER: 'pipes.enum.applicableRulesOptions.option.other',
      UCPURP_LATEST_VERSION: 'UCPURP latest version',
      EUCPURR_LATEST_VERSION: 'EUCPURR latest version',
      ISP_LATEST_VERSION: 'ISP latest version',

      ALLOWED: 'pipes.enum.shipmentOptions.option.allowed',
      NOT_ALLOWED: 'pipes.enum.shipmentOptions.option.notAllowed',
      CONDITIONAL: 'pipes.enum.shipmentOptions.option.conditional',

      WITH: 'pipes.enum.confirmationOptions.option.with',
      WITHOUT: 'pipes.enum.confirmationOptions.option.without',
      MAY_ADD: 'pipes.enum.confirmationOptions.option.mayAdd',

      SIGHT: 'pipes.enum.availabilityTypeOptions.option.sight',
      DEFERRED_PAYMENT:
        'pipes.enum.availabilityTypeOptions.option.deferredPayment',
      ACCEPTANCE: 'pipes.enum.availabilityTypeOptions.option.acceptance',
      NEGOTIABLE_CREDIT:
        'pipes.enum.availabilityTypeOptions.option.negotiation',
      TRANSFERABLE: 'Transferable',
      STANDBY: 'Standby',
      REVOLVING: 'Revolving',
      RED_CLAUSE: 'Red clause',
      GREEN_CLAUSE: 'Green clause',

      // EssDocs Status
      ALL: 'all',
      ACTIVE: 'active',
      FILED: 'filed',
      AMENDMENT_CANCELLED: 'Amendment Cancelled',
      AMENDMENT_ISSUED: 'Amendment Issued',
      AMENDMENT_REJECTED: 'Amendment Rejected',
      AMENDMENT_REQUESTED: 'Amendment Requested',
      CONVERT_SENT: 'Convert Sent',
      CORRECTING_DOCUMENT: 'Correcting Document',
      DOCUMENTS_REJECTED: 'Documents Rejected',
      DOCUMENTS_RETURNED: 'Documents Returned',
      ENDORSEMENT_DRAFTED: 'Endorsement Drafted',
      ENDORSEMENT_SIGNED: 'Endorsement Signed',
      ENDORSEMENT_SENT: 'Endorsement Sent',
      ENDORSEMENT_RETURNED: 'Endorsement Returned',
      PRODUCED: 'Produced',
      TITLE_HELD: 'Title Held',
      VOIDED: 'Voided',
      VOID_REQUESTED: 'Void requested',

      titleHeld: 'Title Held',

      CREATE: 'pipes.enum.option.create',
      MAKE: 'Make',
      READ: 'pipes.enum.option.read',
      CHECK: 'pipes.enum.option.check',
      APPROVE: 'pipes.enum.option.approve',

      DC_IMPORT: 'pipes.enum.option.importDc',
      DC_EXPORT: 'pipes.enum.option.exportDc',
      GUARANTEE: 'pipes.enum.option.guarantee',

      ADDED: 'Added',
      EDITED: 'Edited',
      REMOVED: 'Removed',

      LATEST_DATE_OF_SHIPMENT: 'common.label.latestDateOfShipment',
      SHIPMENT_PERIOD: 'common.label.shipmentPeriod'
    };
  }

  transportOption(value) {
    switch (value) {
      case 'TRANSPORT_DOCUMENT_BOLERO':
        return 'Bolero electronic bill of lading';
      case 'TRANSPORT_DOCUMENT_ESSDOCS':
        return 'essDOCS electronic bill of lading';
      case 'TRANSPORT_DOCUMENT_OTHER':
        return 'Other';
      default:
        return value;
    }
  }

  applicationRules(value) {
    switch (value) {
      case 'UCP_LATEST_VERSION':
        return 'UCP latest version';
      case 'EUCP_LATEST_VERSION':
        return 'eUCP latest version';
      default:
        return value;
    }
  }

  shipmentOption(value) {
    switch (value) {
      case 'ALLOWED':
        return 'Allowed';
      case 'NOT_ALLOWED':
        return 'Not allowed';
      default:
        return value;
    }
  }

  confirmationOption(value) {
    switch (value) {
      case 'WITH':
        return 'Confirm';
      case 'WITHOUT':
        return 'Without';
      case 'MAY_ADD':
        return 'May add';
      default:
        return value;
    }
  }

  availabilityTypeOption(value) {
    switch (value) {
      case 'SIGHT':
        return 'By payment at sight';
      case 'DEFERRED_PAYMENT':
        return 'By deferred payment';
      case 'ACCEPTANCE':
        return 'By acceptance';
      case 'NEGOTIABLE_CREDIT':
        return 'Negotiation';
      case 'TRANSFERABLE':
        return 'Transferable';
      case 'STANDBY':
        return 'Standby';
      case 'REVOLVING':
        return 'Revolving';
      case 'RED_CLAUSE':
        return 'Red clause';
      case 'GREEN_CLAUSE':
        return 'Green clause';
      default:
        return value;
    }
  }

  parse(keys) {
    if (typeof keys === 'string') {
      let label = this.enum[keys] || keys;
      let values = keys;
      if (typeof keys === 'string' && keys.includes(']')) {
        values = keys.slice(keys.indexOf(']') + 1);
      }
      return {
        label,
        value: values
      };
    } else if (keys instanceof Array) {
      return keys.map(key => {
        let label = this.enum[key] || key;
        let values = key;
        if (typeof key === 'string' && key.includes(']')) {
          values = key.slice(key.indexOf(']') + 1);
        }
        return {
          label,
          value: values
        };
      });
    }

    return [];
  }

  convert(key) {
    if (this.enum[key]) {
      return this.enum[key];
    }

    return key;
  }
}

const EnumPipe = new Enum();

$expose('Beautifier', EnumPipe);
$expose('EnumPipe', EnumPipe);

export { EnumPipe };
