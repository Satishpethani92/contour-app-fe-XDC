import { useTranslation } from 'react-i18next';

import { documentTypeToI18nKeyMap } from '../components/LcForm/RequiredDocumentsInput/utils';
import { TYPE_CREDIT } from '../components/LcForm/sections/AvailableBySection/constants';
import { isTypeCreditsArrayField } from '../components/LcForm/sections/AvailableBySection/utils';
import { EnumPipe, nameParser } from '../pipes';

const useTranslateInputValue = () => {
  const { t } = useTranslation();
  return (value, fieldPath) => {
    switch (fieldPath) {
      case 'parties.applicant':
      case 'parties.beneficiary':
      case 'parties.issuer':
      case 'parties.advisingBank':
      case 'parties.confirmingBank':
      case 'parties.drawee':
      case 'parties.availableWithBank':
        return nameParser.beautify(value);
      case 'confirmation':
      case 'typeCredit':
      case 'applicableRules':
      case 'partialShipment':
      case 'transShipment':
      case 'shipment': {
        const enumValue = EnumPipe.parse(value);
        return enumValue ? t(enumValue.label) : value;
      }
      case 'amount':
        return value && value.split(' ').reverse().join(' ');
      case 'tolerance': {
        let tolerance;
        try {
          tolerance = JSON.parse(value);
        } catch (e) {
          tolerance = [0, 0];
        }
        return t('common.text.toleranceChange', {
          value1: tolerance[0],
          value2: tolerance[1]
        });
      }
      default:
        if (fieldPath && fieldPath.indexOf('documentsRequired') === 0) {
          const names = fieldPath.split('.');
          if (
            names[2] === 'documentType' ||
            names[2] === 'transportDocumentType'
          ) {
            return t(documentTypeToI18nKeyMap[value]);
          } else {
            return value;
          }
        }
        if (fieldPath && isTypeCreditsArrayField(fieldPath)) {
          switch (value) {
            case TYPE_CREDIT.SIGHT:
              return t('pipes.enum.availabilityTypeOptions.option.sight');
            case TYPE_CREDIT.DEFERRED_PAYMENT:
              return t(
                'pipes.enum.availabilityTypeOptions.option.deferredPayment'
              );
            case TYPE_CREDIT.ACCEPTANCE:
              return t('pipes.enum.availabilityTypeOptions.option.acceptance');
            case TYPE_CREDIT.NEGOTIABLE_CREDIT:
              return t('pipes.enum.availabilityTypeOptions.option.negotiation');
          }
        }
        if (fieldPath && fieldPath.includes('availableCreditsProps.drawee')) {
          return nameParser.beautify(value);
        }
        return value;
    }
  };
};

export default useTranslateInputValue;
