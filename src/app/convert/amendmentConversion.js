import { DOCUMENT_TYPE } from '../constant/DocumentType';

function getAmendmentTitle(label) {
  const i18nPrefix = 'common.LcForm.label';
  if (label && label.indexOf('documentsRequired') === 0) {
    const names = label.split('.');
    let documentType;

    switch (names[1]) {
      case DOCUMENT_TYPE.INVOICE:
        documentType = 'Invoice';
        break;
      case DOCUMENT_TYPE.TRANSPORT_DOCUMENT:
        documentType = 'Transport document';
        break;
      case DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN:
        documentType = 'Certificate of origin';
        break;
      case DOCUMENT_TYPE.PACKING_LIST:
        documentType = 'Packing list';
        break;
      default:
        documentType = names[1];
    }

    if (
      [
        'documentType',
        'transportDocumentType',
        'subtype',
        'description'
      ].includes(names[2])
    ) {
      return [`${i18nPrefix}.documentsRequired.${names[2]}`, documentType];
    }
  }

  if (label && label.indexOf('otherDocumentsRequired') === 0) {
    const names = label.split('.');
    const affix = names[names.length - 1];
    const docName = names.slice(1, names.length - 1).join('.');

    let documentType;

    switch (docName) {
      case DOCUMENT_TYPE.INVOICE:
        documentType = 'Invoice';
        break;
      case DOCUMENT_TYPE.TRANSPORT_DOCUMENT:
        documentType = 'Transport document';
        break;
      case DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN:
        documentType = 'Certificate of origin';
        break;
      case DOCUMENT_TYPE.PACKING_LIST:
        documentType = 'Packing list';
        break;
      default:
        documentType = docName;
    }

    if (['documentType', 'description'].includes(affix)) {
      return [`${i18nPrefix}.otherDocumentsRequired.${affix}`, documentType];
    }
  }
  if (label && label.indexOf('.typeCredit') !== -1) {
    const i18nTypeCreditAmendmentPrefix =
      'pipes.enum.availabilityTypeOptions.option';
    const labelTypeCrediMapper = {
      'typeCredits.SIGHT.typeCredit': `${i18nTypeCreditAmendmentPrefix}.sight`,
      'typeCredits.ACCEPTANCE.typeCredit': `${i18nTypeCreditAmendmentPrefix}.acceptance`,
      'typeCredits.DEFERRED_PAYMENT.typeCredit': `${i18nTypeCreditAmendmentPrefix}.deferredPayment`,
      'typeCredits.NEGOTIABLE_CREDIT.typeCredit': `${i18nTypeCreditAmendmentPrefix}.negotiation`
    };
    return [labelTypeCrediMapper[label] ?? `${i18nPrefix}.typeCredit`];
  }

  // TODO: revamp upon further clarification from product team
  return [`${i18nPrefix}.${label}`];
}

function getDocumentsRequired(label) {
  switch (label) {
    case 'invoice':
      return 'INVOICE';
    case 'bolero':
      return 'TRANSPORT_DOCUMENT_BOLERO';
    case 'otherTransportDoc':
      return 'TRANSPORT_DOCUMENT_OTHER';
    case 'transportDoc':
      return 'TRANSPORT_DOCUMENT_OTHER';
    case 'certificateOfOrigin':
      return 'CERTIFICATE_OF_ORIGIN';
    case 'packingList':
      return 'PACKING_LIST';
    case 'otherDoc':
      return 'OTHER';
    default:
      return label;
  }
}

const AmendmentConversion = {
  getAmendmentTitle,
  getDocumentsRequired
};

export { AmendmentConversion };
