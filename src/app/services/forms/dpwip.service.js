import { get } from 'lodash';
import { httpService, loadingService, Logger } from 'Services';
import { $expose } from 'Tools';

import { pattern as exportDCInstructionsPattern } from '../../features/DP/components/InstructionToAdviser';
import { toForm as bolToForm } from '../../pipes/bol.pipe';
import { validateDPFormWithPattern } from '../../utils/DPValidation';

class DPWIP {
  constructor() {
    this.scope = null;
    this.status = null;
    this.response = {};
    this.isSaving = false;
    this.fnMap = {
      invoice: 'wipChangeInvoiceInput',
      exportDCInstructions: 'wipChangeInstructionsToNominatedBank',
      billOfLading: 'wipChangeInput',
      otherTransportDoc: 'wipChangeInput',
      packingList: 'wipChangeInput',
      PACKING_LIST: 'wipChangeInput',
      certificateOfOrigin: 'wipChangeInput',
      CERTIFICATE_OF_ORIGIN: 'wipChangeInput',
      otherDocs: 'wipChangeOtherDocs',
      OTHER: 'wipChangeOtherDocs'
    };
    this.toValid = {
      invoice: true,
      exportDCInstructions: true,
      billOfLading: true,
      otherTransportDoc: true,
      packingList: true,
      PACKING_LIST: true,
      certificateOfOrigin: true,
      CERTIFICATE_OF_ORIGIN: true,
      otherDocs: true,
      OTHER: true
    };
  }

  bind(scope) {
    this.scope = scope;
    this.init();
  }

  unbind() {
    this.scope = null;
    this.status = null;
  }

  init() {
    if (this.scope) {
      this.status = {
        open: false,
        message: null,
        actions: []
      };
    }
  }

  applyDraft(response) {
    if (this.scope && response) {
      const formData = { otherDocs: {}, valid: { DPOverview: true } }; // DPOverview is always valid in wip dp
      if (response.documentsSource === 'ESSDOCS') {
        formData.valid.essDocs = false;
      }
      Object.keys(response).forEach(key => {
        switch (key) {
          case 'invoice': {
            if (response.invoice) {
              formData.valid.invoice = true;
              const invoice = response?.invoice;
              const validInvoiceSet = new Set(
                invoice.props
                  .filter(prop => {
                    const amount = prop.amount?.split(/\s+/)[0];
                    if (amount > 0) {
                      return prop;
                    }
                  })
                  .map(prop => prop.amount)
              );
              formData.invoice = invoice;
              formData.valid.invoice =
                validInvoiceSet.size === invoice.props.length || false;
              formData.validInvoiceSet = validInvoiceSet;
            }
            break;
          }
          case 'otherTransportDoc': {
            break;
          }
          case 'billOfLading': {
            const { props } = bolToForm(response.billOfLading);
            if (props) {
              formData.otherTransportDoc = props;
              formData.valid.otherTransportDoc = true;
            }
            break;
          }
          case 'otherDocs': {
            Object.keys(response.otherDocs).forEach(docName => {
              const docPayload = response.otherDocs[docName];
              if (docPayload && typeof docPayload === 'object') {
                formData.otherDocs[docName] = docPayload;
                formData.valid[docName] = true;
              }
            });
            break;
          }
          case 'certOfOrigin': {
            formData.certificateOfOrigin = response.certOfOrigin;
            if (this.toValid.certificateOfOrigin) {
              formData.valid.certificateOfOrigin = true;
            }
            break;
          }
          default:
            formData[key] = response[key];
            if (this.toValid[key]) {
              if (key === 'exportDCInstructions') {
                const { missingItems } = validateDPFormWithPattern(
                  response[key],
                  exportDCInstructionsPattern
                );
                formData.valid[key] = missingItems.length === 0;
              } else {
                formData.valid[key] = true;
              }
            }
        }
      });
      this.scope.fillDpFromDraft.call(this.scope, formData);
    }
  }

  async hasDraft() {
    if (this.scope) {
      let key = get(this.scope, 'state.lcAppLinId');
      try {
        await httpService.loadAutosave(key);
        return true;
      } catch (err) {
        Logger.warn(err);
        return false;
      }
    }
  }

  async saveDraft(keyname, draftPayload) {
    if (this.isSaving === true) {
      this.status = {
        type: 'ERROR',
        message: 'services.forms.dpwip.text.waitForDraftToBeSaved'
      };
    }

    let fn = this.fnMap[keyname];
    if (fn && this.scope && this.scope.prepareDPPayload) {
      await this.scope[fn].call(this.scope, draftPayload, false);

      try {
        loadingService.show();
        const payload = await this.scope.prepareDPPayload();
        const key = get(this.scope, 'state.lcAppLinId');
        await httpService.autosave(key, payload);
        this.status = {
          type: 'SUCCESS',
          open: true,
          message: 'services.forms.dpwip.text.draftSaved'
        };
        loadingService.hide();
      } catch (err) {
        Logger.warn(err);
        this.status = {
          type: 'ERROR',
          open: true,
          message:
            'services.forms.dpwip.text.failedToSaveDraft.internetConnection'
        };
        loadingService.hide();
      }
    } else {
      this.status = {
        type: 'ERROR',
        message: 'services.forms.dpwip.text.failedToSaveDraft.noContext'
      };
    }

    return this.status;
  }

  async loadDraft() {
    if (this.scope) {
      let key = get(this.scope, 'state.lcAppLinId');

      try {
        let response = await httpService.loadAutosave(key);
        this.response = response;
        this.applyDraft(response);
        this.status = {
          type: 'SUCCESS',
          message: 'Draft has been loaded'
        };
      } catch (err) {
        Logger.warn(err);
        this.status = {
          type: 'ERROR',
          message: 'Failed to save draft, please check your Internet connection'
        };
      }
    } else {
      this.status = {
        type: 'ERROR',
        message: 'Fail to save draft, unable to find context'
      };
    }

    return this.status;
  }

  async deleteDraft() {
    if (this.isSaving === true) {
      this.status = {
        type: 'ERROR',
        message: 'Please wait for the previous draft to be saved'
      };
    }

    if (this.scope) {
      let key = get(this.scope, 'state.lcAppLinId');
      try {
        await httpService.autosave(key, {});
        this.status = {
          type: 'SUCCESS',
          open: true,
          message: 'Draft has been deleted'
        };
      } catch (err) {
        Logger.warn(err);
        this.status = {
          type: 'ERROR',
          open: true,
          message:
            'Failed to delete draft, please check your Internet connection'
        };
      }
    }

    return this.status;
  }
}

const dpwip = new DPWIP();
$expose('dpwip', dpwip);

export { dpwip };
