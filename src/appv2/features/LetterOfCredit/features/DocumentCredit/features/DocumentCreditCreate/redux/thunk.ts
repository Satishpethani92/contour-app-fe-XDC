import { toast } from '@contour/ui-templates/components';
import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  IdentitySliceState,
  currentIdentitySelector
} from 'src/appv2/modules/identity';
import {
  applyLocApplication,
  createTemplate,
  getRecentDcs,
  getTemplate,
  handleAsyncWorkflow,
  updateTemplate
} from 'src/appv2/services';
import { RootState } from 'src/store';
import { FEException, WorkflowResultPayload } from 'src/types';
import { initialiseToForm } from '../../../api/transformToForm';
import { formToPayload } from '../../../api/transformToPayload';
import { getDefaulBanksRefsAndIssuerDetails } from '../../../form';
import {
  DocumentCreditForm,
  DocumentCreditSliceState,
  DocumentCreditTemplate,
  IDENTIFIER,
  InitialiseAction
} from '../../../redux';
import {
  createFlowDataState,
  locAppToState,
  templateToState
} from '../api/transform';
import { TFunction } from 'react-i18next';

export const initialiseCreateForm = createAsyncThunk<
  InitialiseAction['payload'],
  { linearId?: string; templateId?: string; t: TFunction },
  { state: RootState & DocumentCreditSliceState & IdentitySliceState }
>(
  `${IDENTIFIER}/initialiseCreateForm`,
  async ({ linearId, templateId, t }, { getState, rejectWithValue }) => {
    const state = getState();

    const currentIdentity = currentIdentitySelector(state);

    if (!currentIdentity) {
      return rejectWithValue(FEException.missingCurrentIdentity);
    }

    if (linearId) {
      try {
        const recentTransactions = await getRecentDcs();

        const selectedTxn = recentTransactions.find(
          dc => dc._data?.linearId.id === linearId
        );

        if (!selectedTxn) {
          toast.error({
            title: t('toast:newFromRecentFailedTitle'),
            content: t('toast:newFromRecentFailedContent')
          });
          return {};
        }

        const data = locAppToState(currentIdentity, selectedTxn);

        data.formdata = {
          ...data.formdata,
          ...getDefaulBanksRefsAndIssuerDetails()
        };
        return data;
      } catch (e) {
        toast.error({
          title: t('toast:newFromRecentFailedTitle'),
          content: t('toast:newFromRecentFailedContent')
        });
      }
    }

    if (templateId) {
      try {
        const template = await getTemplate<DocumentCreditForm>(templateId);
        const data = templateToState(currentIdentity, template);
        data.formdata = {
          ...data.formdata,
          ...getDefaulBanksRefsAndIssuerDetails()
        };
        return data;
      } catch {
        toast.error({
          title: t('toast:newFromTemplateFailedTitle'),
          content: t('toast:newFromTemplateFailedContent')
        });
      }
    }

    return {
      formdata: initialiseToForm(currentIdentity),
      flowdata: createFlowDataState()
    };
  }
);

export const saveTemplate = createAsyncThunk<
  DocumentCreditTemplate,
  { id?: string; title: string; payload: DocumentCreditForm },
  { state: DocumentCreditSliceState }
>(`${IDENTIFIER}/saveTemplate`, ({ id, title, payload }) =>
  id
    ? updateTemplate(id, { title, starred: false, payload })
    : createTemplate({ title, starred: false, payload })
);

export const createDC = createAsyncThunk<
  WorkflowResultPayload,
  {
    formdata: DocumentCreditForm;
    draftComment?: string;
    bypass?: boolean;
  },
  { state: DocumentCreditSliceState }
>(`${IDENTIFIER}/createDC`, ({ formdata, draftComment, bypass }) => {
  const payload = formToPayload(formdata, draftComment, undefined, undefined, {
    empty: false
  });
  return applyLocApplication(payload, bypass).then(workflowResult =>
    handleAsyncWorkflow(workflowResult)
  );
});
