import { httpService } from 'src/app/services/http';
import { CURRENCIES } from 'src/app/services/currencies';
import { $expose } from 'Tools';

class DefinitionsPipe {
  constructor() {
    this.definitions = null;
  }

  getDefinitions() {
    if (this.definitions) {
      return Promise.resolve(this.definitions);
    }

    return httpService
      .getDefinitions()
      .then(data => {
        this.definitions = {
          availabilityTypeOptions: data.CreditType,
          partialShipmentOptions: data.Shipment,
          transhipmentOptions: data.Shipment,
          confirmationOptions: data.LOCConfirmation,
          applicableRulesOptions: data.ApplicableRules,
          disposalOfDocumentsOptions: data.DisposalOfDocumentsCode,
          documentTypeOptions: data.DocumentType,
          formOfDcOptions: data.FormOfDc,
          EssDocsURL: data.EssDocsURL || [],
          documentSources: data.DocumentSources,

          // add them from api response
          currencyOptions: CURRENCIES,
          transportDocOptions: [
            'TRANSPORT_DOCUMENT_BOLERO',
            // 'TRANSPORT_DOCUMENT_ESSDOCS',
            'TRANSPORT_DOCUMENT_OTHER'
          ],
          incotermsOptions: ['EXW', 'FCA', 'FOB']
        };
        return Promise.resolve(this.definitions);
      })
      .catch(error => {
        return Promise.reject(error);
      });
  }
}

const definitionsPipe = new DefinitionsPipe();
$expose('definitionsPipe', definitionsPipe);
export { definitionsPipe };
