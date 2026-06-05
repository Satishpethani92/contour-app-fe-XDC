import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { objectKeys } from 'src/appv2/utils/object';
import { States, states } from 'src/appv2/utils/status/helpers';
import { DcFlowTypeType, Nullable } from 'src/types';
import { useDocumentCreditContext } from '../context';
import {
  FormDraftFlow,
  FormDraftFlowType,
  FormFlow,
  FormFlowConfiguration,
  getFormFlowConfiguration,
  getReceiverParty
} from '../form';
import {
  DocumentCreditFlow,
  DocumentCreditFormIdentity,
  DocumentCreditFormParties,
  flowDataSelector,
  formdataSelector,
  formPartiesSelector,
  formTypeSelector
} from '../redux';
import useFormUser from './useFormUser';

export type UseFormFlow = {
  returnReason: DocumentCreditFlow['returnReason'];
  partyReturnReason: DocumentCreditFlow['partyReturnReason'];
  flow: DocumentCreditFlow['flow'];
  flowType: DcFlowTypeType;
  flowPrev: DocumentCreditFlow['flow'];
  flowDraft: Nullable<States<typeof FormDraftFlow>>;
  flowI18nKey: string;
  flowResponder: Nullable<DocumentCreditFormIdentity>;
  flowReceiver: Nullable<DocumentCreditFormIdentity>;
  formFlowConfig: FormFlowConfiguration;
  flowEditable: boolean;
};

export default (): UseFormFlow => {
  const { formConfig, formFlowsEditable, formReceivers } =
    useDocumentCreditContext();
  const { userFormParty } = useFormUser();
  const flowData = useSelector(flowDataSelector);
  const {
    flow: flowState,
    flowPrev,
    flowCancel,
    flowDraft: flowDraftState,
    flowCancelDraft,
    returnReason,
    respondParty,
    partyReturnReason
  } = flowData || {};
  const parties = useSelector(formPartiesSelector);
  const formValue = useSelector(formdataSelector);
  const flowType = useSelector(formTypeSelector);

  const flow = useMemo(
    () => (userFormParty.issuingBank ? flowCancel ?? flowState : flowState),
    [flowCancel, flowState, userFormParty.issuingBank]
  );

  const flowDraftFromState = useMemo(
    () =>
      userFormParty.issuingBank
        ? flowCancelDraft ?? flowDraftState
        : flowDraftState,
    [flowCancelDraft, flowDraftState, userFormParty.issuingBank]
  );
  const formFlowConfig = useMemo(
    () => getFormFlowConfiguration(formConfig, flowDraftFromState),
    [flowDraftFromState, formConfig]
  );

  const flowDraft = useMemo(
    () =>
      flowDraftFromState
        ? states(FormDraftFlow)(flowDraftFromState as FormDraftFlowType)
        : null,
    [flowDraftFromState]
  );

  const flowI18nKey = useMemo(
    () => objectKeys(FormFlow).find(key => FormFlow[key] === flow) ?? '',
    [flow]
  );

  const flowResponder = useMemo(
    () =>
      respondParty
        ? parties[respondParty as keyof DocumentCreditFormParties]
        : undefined,
    [parties, respondParty]
  );

  const flowReceiver = useMemo(
    () =>
      formReceivers
        ? parties[
            getReceiverParty(
              formReceivers,
              formValue
            ) as keyof DocumentCreditFormParties
          ]
        : undefined,
    [parties, formReceivers, formValue]
  );

  const flowEditable = useMemo(
    () => !!flow && !!formFlowsEditable && formFlowsEditable.includes(flow),
    [flow, formFlowsEditable]
  );

  return useMemo(
    () => ({
      returnReason,
      partyReturnReason,
      flow,
      flowPrev,
      flowDraft,
      flowI18nKey,
      flowResponder,
      flowReceiver,
      formFlowConfig,
      flowEditable,
      flowType
    }),
    [
      returnReason,
      partyReturnReason,
      flow,
      flowPrev,
      flowDraft,
      flowI18nKey,
      flowResponder,
      flowReceiver,
      formFlowConfig,
      flowEditable,
      flowType
    ]
  );
};
