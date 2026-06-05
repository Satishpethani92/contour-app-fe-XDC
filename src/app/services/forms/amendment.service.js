import { isEmpty } from 'lodash';
import { format } from 'Wrappers/datefns';

import { DC_FORM_FIELD_SET } from '../../constant/DcForm';

function flatten(object) {
  const flat = (obj, flattenObject = {}, prefix) => {
    Object.keys(obj).forEach(obj_key => {
      let k = prefix ? [prefix, obj_key].join('.') : obj_key;
      let value = obj[obj_key];
      if (Object.prototype.toString.call(value) === '[object Object]') {
        flat(value, flattenObject, k);
      } else if (obj_key === 'documentsRequired') {
        value.forEach(doc => {
          flat(doc, flattenObject, `documentsRequired.${doc.documentType}`);
        });
      } else if (obj_key === 'otherDocumentsRequired') {
        value.forEach(doc => {
          flat(
            doc,
            flattenObject,
            `otherDocumentsRequired.${doc.documentType}`
          );
        });
      } else if (obj_key === 'typeCredits') {
        value?.forEach(item => {
          flat(item, flattenObject, `typeCredits.${item.typeCredit}`);
        });
      } else {
        flattenObject[k] = value;
      }
    });
    return flattenObject;
  };

  return flat(object, {});
}

function flattenKeys(object) {
  const flat = (obj, arr = [], prefix) => {
    Object.keys(obj).forEach(obj_key => {
      let k = prefix ? [prefix, obj_key].join('.') : obj_key;
      let value = obj[obj_key];
      if (Object.prototype.toString.call(value) === '[object Object]') {
        flat(value, arr, k);
      } else if (obj_key === 'documentsRequired') {
        value.forEach(doc => {
          flat(doc, arr, `documentsRequired.${doc.documentType}`);
        });
      } else if (obj_key === 'otherDocumentsRequired') {
        value.forEach(doc => {
          flat(doc, arr, `otherDocumentsRequired.${doc.documentType}`);
        });
      } else if (obj_key === 'typeCredits') {
        value?.forEach(item => {
          flat(item, arr, `typeCredits.${item.typeCredit}`);
        });
      } else {
        arr.push(k);
      }
    });
    return arr;
  };

  return flat(object, []);
}

function stringify(data) {
  const type = Object.prototype.toString.call(data);
  switch (type) {
    case '[object String]':
      if (/\d{4}-\d{2}-\d{2}/.test(data) === true) {
        return data.replace(/^\d{2}(\d{2})-(\d{2})-(\d{2})$/, '$1/$2/$3');
      }
      return data;

    case '[object Boolean]':
    case '[object Null]':
    case '[object Number]':
    case '[object Object]':
    case '[object Math]':
    case '[object Function]':
      return JSON.stringify(data);

    case '[object Array]':
      if (data.length === 3 && data[0] > 1970 && data[1] < 13 && data[2] < 32) {
        let d = new Date(data[0], data[1] - 1, data[2]);
        return format(d, 'yy/MM/dd');
      }
      return JSON.stringify(data);

    case '[object RegExp]':
    case '[object Symbol]':
      return data.toString();

    case '[object Undefined]':
      return 'undefined';

    case '[object Date]':
      return format(data, 'yy/MM/dd');

    default:
      return toString(Array.from(data));
  }
}

/**
 * (LcForm, LcForm) => LcFormChange
 */
export function diffLC(oldLC, newLC) {
  const flattenOldLC = flatten(oldLC);
  const flattenNewLC = flatten(newLC);
  const keysSet = new Set([].concat(flattenKeys(oldLC), flattenKeys(newLC)));

  let diff_result = {};
  if (!isEmpty(oldLC)) {
    Array.from(keysSet).forEach(key => {
      const oldValue = flattenOldLC[key];
      const newValue = flattenNewLC[key];

      if (!oldValue && newValue) {
        diff_result[key] = { add: stringify(newValue) };
      } else if (oldValue && !newValue) {
        diff_result[key] = { remove: stringify(oldValue) };
      } else if (oldValue && newValue) {
        if (stringify(oldValue) !== stringify(newValue)) {
          diff_result[key] = {
            change: true,
            changeFrom: stringify(oldValue),
            changeTo: stringify(newValue)
          };
        }
      }
    });
  }

  return diff_result;
}

export const getAmendedFieldSet = fieldPath => {
  switch (fieldPath) {
    case 'parties.applicant':
    case 'partyAddresses.applicant':
    case 'parties.beneficiary':
    case 'partyAddresses.beneficiary':
      return DC_FORM_FIELD_SET.CORPORATES;

    case 'parties.issuer':
    case 'partyAddresses.issuer':
    case 'parties.advisingBank':
    case 'partyAddresses.advisingBank':
    case 'confirmation':
    case 'parties.confirmingBank':
    case 'partyAddresses.confirmingBank':
    case 'typeCredit':
    case 'deferredPaymentDetails':
    case 'draftsAt':
    case 'parties.drawee':
    case 'partyAddresses.drawee':
    case 'parties.availableWithBank':
    case 'partyAddresses.availableWithBank':
    case 'typeCreditsCondition':
      return DC_FORM_FIELD_SET.BANKS;

    case 'applicationDate':
    case 'formOfDocumentaryCredit':
    case 'applicableRules':
    case 'otherApplicableRules':
    case 'amount':
    case 'tolerance':
    case 'additionalAmountsCovered':
    case 'expiryDate':
    case 'issueDate':
    case 'placePresentation':
      return DC_FORM_FIELD_SET.KEY_TERMS;

    case 'partialShipment':
    case 'transShipment':
    case 'shipment':
    case 'lastShipmentDate':
    case 'shipmentPeriod':
    case 'goods':
    case 'periodPresentation':
    case 'typeOfPresentation':
    case 'placeOfTakingInCharge':
    case 'portLoading':
    case 'portDischarge':
    case 'placeOfFinalDestination':
      return DC_FORM_FIELD_SET.SHIPMENT_DETAILS;

    case 'detailsCharges':
    case 'additionalConditions':
    case 'issuerClause.content':
    case 'instructionsToPayingBank':
      return DC_FORM_FIELD_SET.DC_DETAILS;

    case 'issuedLCRef':
    case 'advisedLCRef':
    case 'confirmedLCRef':
    case 'availableWithLCRef':
      return DC_FORM_FIELD_SET.DC_REFERENCE;

    default: {
      const firstKey = fieldPath.split('.')[0];
      switch (firstKey) {
        case 'documentsRequired':
        case 'otherDocumentsRequired':
          return DC_FORM_FIELD_SET.DC_DETAILS;
        case 'typeCredits':
          return DC_FORM_FIELD_SET.BANKS;
        case 'attachments':
          return DC_FORM_FIELD_SET.ATTACHMENTS;
      }
    }
  }
};

export const groupDiffIntoFieldSet = diff => {
  return Object.keys(diff).reduce((diffWithFieldSet, key) => {
    const fieldSetKey = getAmendedFieldSet(key);
    if (diffWithFieldSet[fieldSetKey]) {
      diffWithFieldSet[fieldSetKey][key] = diff[key];
    } else {
      diffWithFieldSet[fieldSetKey] = {
        [key]: diff[key]
      };
    }
    return diffWithFieldSet;
  }, {});
};
