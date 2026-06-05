import { objectEntries } from 'src/appv2/utils/object';
import { Nullable, UserPartyType } from 'src/types';
import {
  AnyBank,
  FormDraftFlow,
  FormDraftFlowType,
  FormFlowAction,
  FormFlowSectionType,
  Sections
} from './static';
import { getPartyFieldsKey } from './utils';

// To accomodate other forms of diff compare if needed
export enum FormValueDefaultBaseline {
  Previous,
  Current
}

export type FormFlowProperties = {
  /**
   * @description
   * Not editable field or section.
   */
  readOnly?: boolean;
  /**
   * @description
   * Allow showing of alerts in sections or based on fields.
   */
  showAlerts?: boolean;

  /**
   * @description
   * By default all fields are visible, whether to hide the field or section.
   */
  hidden?: boolean;
};

export type FormFlowMetadata = {
  /**
   * @description
   * Allows action buttons on the form.
   * Main flow actions will be overrides by draft flow actions.
   */
  actions?: string[];
  /**
   * @description
   * Overrides section level configuration.
   */
  fields?: { [key: string]: FormFlowProperties };
  /**
   * @description
   * Allows fields sections on the form.
   * Main flow sections will be merges with draft flow sections.
   * @note Draft flow sections configuration is absolute.
   */
  sections?: { [key in FormFlowSectionType]?: FormFlowProperties };
  /**
   * @description
   * Form level read-only configuration.
   */
  readOnly?: boolean;
  /**
   * @description
   * Indicates to overwrites fields and sections level read-only with form level read-only.
   * @note Only set on draft flow.
   */
  overrides?: boolean;
  /**
   * @description
   * Parties eligible to view the changes.
   * if defined, track change will be restricted to the specified parties
   * @note By default, enabled for all.
   */
  trackChangeEligibleParties?: UserPartyType[];
  /**
   * @description
   * Baseline strategy for diff display
   * @note By default, historical state is used
   */
  diffBaseline?: FormValueDefaultBaseline;
};

export type FormFlowConfiguration = {
  actions: { [key in string]: boolean };
  fields: { [key: string]: FormFlowProperties };
  sections: { [key in FormFlowSectionType]?: FormFlowProperties };
  readOnly?: boolean;
  trackChangeEligibleParties?: UserPartyType[];
};

export const staticSections: FormFlowMetadata['sections'] = {
  [Sections.corporates]: { readOnly: undefined },
  [Sections.banks]: { readOnly: undefined },
  [Sections.keyTerms]: { readOnly: undefined },
  [Sections.shipmentDetails]: { readOnly: undefined },
  [Sections.documentDetails]: { readOnly: undefined },
  [Sections.comments]: { readOnly: undefined }
};

export const formDraftFlow: Record<
  FormDraftFlowType,
  Omit<FormFlowMetadata, 'fields'>
> = {
  [FormDraftFlow.CREATE]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.InternalDiscard,
      FormFlowAction.InternalEdit
    ],
    readOnly: true,
    overrides: true
  },
  [FormDraftFlow.EDIT]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.ViewPreview,
      FormFlowAction.InternalEdit
    ],
    sections: { [Sections.comments]: { readOnly: false } }
  },
  [FormDraftFlow.CHECK]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.InternalReject,
      FormFlowAction.InternalApprove
    ],
    sections: { [Sections.comments]: { readOnly: false } },
    readOnly: true,
    overrides: true
  },
  [FormDraftFlow.APPROVE]: {
    actions: [
      FormFlowAction.TrackChanges,
      FormFlowAction.InternalReject,
      FormFlowAction.InternalApprove
    ],
    sections: { [Sections.comments]: { readOnly: false } },
    readOnly: true,
    overrides: true
  },
  [FormDraftFlow.VIEW]: {
    actions: [FormFlowAction.TrackChanges],
    sections: { [Sections.supportDocuments]: { readOnly: true } },
    readOnly: true,
    overrides: true
  }
};

export const formFlow: Record<string, FormFlowMetadata> = {
  DEFAULT: {
    sections: staticSections,
    readOnly: true
  }
};

export const getFormFlowConfiguration = (
  fflow: Nullable<FormFlowMetadata>,
  draftAction: Nullable<string>
): FormFlowConfiguration => {
  const fdflow = draftAction
    ? formDraftFlow[draftAction as FormDraftFlowType]
    : undefined;
  const mergeProperties = (
    config: FormFlowMetadata['fields'] | FormFlowMetadata['sections'],
    _fdflow: FormFlowMetadata
  ) =>
    _fdflow.overrides && config
      ? objectEntries(config).reduce(
          (accu, [key, value]) => ({
            ...accu,
            [key]: { ...value, readOnly: _fdflow.readOnly }
          }),
          config
        )
      : config;

  const mergeConfig = (
    config: FormFlowMetadata,
    _fdflow: FormFlowMetadata
  ): FormFlowMetadata => {
    // Overrides form flow sections with draft flow read-only.
    const fflowSections = mergeProperties(config.sections, _fdflow);
    // Overrides form flow fields with draft flow read-only.
    const fflowFields = mergeProperties(config.fields, _fdflow);

    return {
      ...config,
      ..._fdflow,
      fields: fflowFields,
      sections: { ...fflowSections, ..._fdflow.sections }
    };
  };
  const formConfig = fflow
    ? fdflow
      ? mergeConfig(fflow, fdflow)
      : fflow
    : // Fallback to DEFAULT and VIEW flow.
      mergeConfig(formFlow.DEFAULT, formDraftFlow.VIEW);

  const { overrides, ...config } = formConfig;

  return {
    ...config,
    sections: config.sections ?? {},
    fields: config.fields ?? {},
    actions:
      config.actions?.reduce(
        (accu, action) => ({ ...accu, [action]: true }),
        {} as FormFlowConfiguration['actions']
      ) ?? ({} as FormFlowConfiguration['actions'])
  };
};

export const getFormFlowReadOnly = (config: FormFlowConfiguration): boolean => {
  const definedSections = Object.values(config.sections).filter(
    ({ readOnly }) => readOnly !== undefined
  );
  if (definedSections.some(({ readOnly }) => readOnly === false)) {
    return false;
  }
  return !!config.readOnly;
};

export const getReceiverParty = (
  receivers: UserPartyType | UserPartyType[],
  formdata?: any
) =>
  Array.isArray(receivers)
    ? receivers.find(receiver => {
        const fieldKey = getPartyFieldsKey(receiver).x500;
        const receiverX500 = formdata[fieldKey];
        return !!receiverX500 && receiverX500 !== AnyBank;
      })
    : receivers;
