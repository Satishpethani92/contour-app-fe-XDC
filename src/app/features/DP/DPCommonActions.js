import { mapValues, isEmpty, pickBy, get } from 'lodash';
import { nextDocument } from 'Tools';
import {
  DOCUMENT_TRANSFER_TYPES_KEYS,
  MAILING_TYPES,
  TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS
} from 'src/app/enum';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';

export const DPCommonActions = {
  prepareOutsideTransferUpdate: function () {
    let otherDocs = mapValues(this.state.otherDocs, doc =>
      DPCommonActions.convertToTransferModeUpdate(doc, MAILING_TYPES.DOCUMENT)
    );

    const isInvoiceModeOfTransferSupported = isVersionCompatible(
      Feature.InvoiceV2,
      this.state.contractVersion
    );
    const invoices = this.state.invoice?.props;
    const mapInvoiceModeofTransfer = () =>
      invoices?.reduce((invoiceMap, invoice, index) => {
        invoice[MAILING_TYPES.DEFAULT] ===
          DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR &&
          invoiceMap.push({
            index,
            ...DPCommonActions.convertToTransferModeUpdate(
              invoice,
              MAILING_TYPES.DEFAULT
            )
          });
        return invoiceMap;
      }, []);
    const outsideTransferUpdate = {
      billOfLading: DPCommonActions.convertToTransferModeUpdate(
        this.state.otherTransportDoc,
        MAILING_TYPES.DEFAULT
      ),
      certOfOrigin: DPCommonActions.convertToTransferModeUpdate(
        this.state.certificateOfOrigin,
        MAILING_TYPES.DOCUMENT
      ),
      packingList: DPCommonActions.convertToTransferModeUpdate(
        this.state.packingList,
        MAILING_TYPES.DOCUMENT
      ),
      otherDocs: pickBy(otherDocs, value => !isEmpty(value))
    };

    if (isInvoiceModeOfTransferSupported) {
      outsideTransferUpdate['invoiceProperties'] = mapInvoiceModeofTransfer();
    }

    return pickBy(outsideTransferUpdate, value => !isEmpty(value));
  },

  changeInvoiceInput: function (event, shouldGoNextTab) {
    let validInvoiceSet = new Set(event.props);
    let isInvoiceValid = true;
    if (!event?.isInvoiceOptional) {
      validInvoiceSet = new Set(
        event.props
          .filter(prop => {
            const amount = prop.amount?.split(/\s+/)[0];
            if (amount > 0) {
              return prop;
            }
          })
          .map(prop => prop.amount)
      );
      isInvoiceValid = validInvoiceSet.size === event.props.length || false;
    }
    this.setState(
      state => ({
        invoice: event,
        valid: { ...state.valid, invoice: isInvoiceValid },
        validInvoiceSet,
        errors: state.errors.filter(
          currentError =>
            currentError._type !== get(this.currentDocument, 'props.name')
        )
      }),
      () => {
        if (shouldGoNextTab) {
          nextDocument();
        }
      }
    );
  },

  convertToTransferModeUpdate: function (data, mailKey) {
    return get(data, mailKey) ===
      DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR
      ? pickBy(data, (value, key) =>
          Object.values(TRANSFERRED_OUTSIDE_OF_CONTOUR_KEYS).includes(key)
        )
      : undefined;
  }
};
