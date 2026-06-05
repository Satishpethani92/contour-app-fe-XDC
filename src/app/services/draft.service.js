import React from 'react';
import { httpService } from 'Services';
import { $expose } from 'Tools';

import ConfirmDraftModal from '../components/Common/Modal/ConfirmDraftModal';

import modalService from './modal.service';
import { handleAsyncWorkflow } from 'src/appv2/services/draft';

class DraftService {
  constructor() {
    this.drafts = new Map();
  }

  getDraft(draftId) {
    return httpService.getDraft(draftId).then(latestDraft => {
      this.drafts.set(draftId, latestDraft);
      return Promise.resolve(latestDraft);
    });
  }

  async updateDraft(draftId, data) {
    const workflowResult = await httpService.updateDraft(draftId, data);
    return await handleAsyncWorkflow(workflowResult);
  }

  async deleteDraft(draftId) {
    const workflowResult = await httpService.deleteDraft(draftId);
    return await handleAsyncWorkflow(workflowResult);
  }

  async responseDraft(draftId, data) {
    const workflowResult = await httpService.responseDraft(draftId, data);
    return await handleAsyncWorkflow(workflowResult);
  }

  getActionFlow(draftId) {
    let draft = this.drafts.get(draftId);

    if (!draft) {
      return undefined;
    }

    return draft.action.flow;
  }

  launchConfirmDraftModal(draftAction) {
    return modalService.launchModal(({ resolve, reject, closeModal }) => {
      const handleConfirm = draftComment => {
        closeModal();
        resolve(draftComment);
      };

      const handleCancel = () => {
        closeModal();
        reject();
      };

      return (
        <ConfirmDraftModal
          draftAction={draftAction}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      );
    });
  }
}

const draftService = new DraftService();
$expose('draftService', draftService);
export { draftService };
