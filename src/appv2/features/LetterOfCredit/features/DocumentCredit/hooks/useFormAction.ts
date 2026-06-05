import { RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useHistory, generatePath } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { MainRoutes } from 'src/appv2/routes';
import useQuery from 'src/appv2/hooks/useQuery';
import { FormProps } from 'src/appv2/components/Form';
import { parseToValue } from 'src/appv2/components/Currency';
import { removeAllValidationError } from 'src/appv2/components/Form/redux';
import { routes as locRoutes } from 'src/appv2/features/LetterOfCredit/routes';
import { useLocId } from 'src/appv2/features/LetterOfCredit/hooks';
import {
  updateFlowdata,
  DocumentCreditForm,
  flowDataSelector,
  bnoVersionSelector
} from '../redux';
import {
  AnyBank,
  DocumentCreditContainer,
  FormDraftFlow,
  KeyTerms,
  NotOnContour
} from '../form';
import useFormStatus from './useFormStatus';
import useFormValue from './useFormValue';
import { identityVersionsSelector } from 'src/appv2/modules/identity';
import compareVersions from 'compare-versions';
import useFormParty from './useFormParty';
import { setModalProps } from '../../../redux';
import { UserParty } from 'src/types';
import { BnoProducts } from '../../../enum';

type FormSubmitOpts = {
  callback: () => void;
  invalid?: (valid: boolean) => void;
};

export type UseFormAction = {
  formId: string | undefined;
  formRef: RefObject<HTMLFormElement>;
  formSubmit: (opts: FormSubmitOpts) => void;
  onFormChange: FormProps<DocumentCreditForm>['onChange'];
  onFormValidate: FormProps<DocumentCreditForm>['onValidate'];
  onFormSubmit: FormProps<DocumentCreditForm>['onSubmit'];
  viewMode: () => void;
  editMode: (flow?: string) => void;
  goOverview: (refresh?: boolean) => void;
  goList: () => void;
  goRedirect: (refresh?: boolean) => void;
  goBack: (revertMode?: (withData?: boolean) => void) => void;
};

export default (): UseFormAction => {
  const history = useHistory();
  const locId = useLocId();
  const [typeQuery] = useQuery('type');
  const [dispatch] = useAppDispatch();
  const formRef = useRef<HTMLFormElement>(null);
  const actionRef = useRef<FormSubmitOpts>();
  const [formId, setFormId] = useState<string | undefined>(
    DocumentCreditContainer
  );
  const [submitting, setSubmitting] = useState(false);
  const { flow } = useSelector(flowDataSelector) || {};
  const { isEditMode } = useFormStatus();
  const { formError, setFormValid, setFormValue } = useFormValue();
  const {
    formPartyKeys: { issuingBank, advisingBank, availableWithBank },
    formParty
  } = useFormParty();

  const bnoContractVersion = useSelector(bnoVersionSelector);
  const bnoDCVersion = bnoContractVersion?.contents.find(
    e => e.product === BnoProducts.DC
  )?.cordappVersion;
  const applicantVersion = useSelector(identityVersionsSelector).find(
    i => i.x500name === formParty.applicant?.x500
  )?.cordappVersion;

  // Default to false
  const applicantLowerVersion =
    applicantVersion && bnoDCVersion
      ? compareVersions(applicantVersion, bnoDCVersion) < 0
      : false;

  const formSubmit = useCallback(
    (opts: FormSubmitOpts) => {
      if (applicantLowerVersion) {
        dispatch(
          setModalProps({
            parties: [UserParty.applicant]
          })
        );
        return;
      }

      if (submitting) {
        return;
      }

      setSubmitting(true);

      actionRef.current = opts;
      setFormId(undefined);
      formRef.current &&
        setTimeout(() => {
          setSubmitting(false);
          formRef.current?.submit();
        });

      const fn = actionRef.current.invalid;

      actionRef.current.invalid = (v: boolean) => {
        setSubmitting(false);
        fn && fn(v);
      };
    },
    [formRef, submitting, dispatch, applicantLowerVersion]
  );

  const onFormChange = useCallback(
    (nextValue: any, { touched }: any) => {
      if (nextValue[KeyTerms.amount]) {
        const [, code] = parseToValue(nextValue[KeyTerms.amount]);
        nextValue[KeyTerms.amountCode] = code;
      }

      if (
        nextValue[issuingBank.x500] === nextValue[advisingBank.x500] &&
        ![AnyBank, NotOnContour, nextValue[issuingBank.x500]].includes(
          nextValue[availableWithBank.x500]
        )
      ) {
        nextValue[availableWithBank.x500] = '';
      }

      setFormValue(nextValue, touched);
    },
    [setFormValue, issuingBank, advisingBank, availableWithBank]
  );

  const onFormValidate = useCallback(
    ({ valid }: any) => {
      if (submitting) {
        return;
      }

      setSubmitting(true);
      actionRef.current?.invalid?.(valid);
      setFormId(DocumentCreditContainer);
      setFormValid(valid);
      setSubmitting(false);
    },
    [setFormValid, submitting]
  );

  const onFormSubmit = useCallback(() => {
    actionRef.current?.callback();
  }, [actionRef]);

  const viewMode = useCallback(() => {
    dispatch(updateFlowdata({ flowDraft: FormDraftFlow.VIEW }));
  }, [dispatch]);

  const editMode = useCallback(
    (nextFlow?: string) => {
      dispatch(
        updateFlowdata(
          nextFlow
            ? { flow: nextFlow, flowPrev: flow }
            : { flowDraft: FormDraftFlow.EDIT, flowPrev: flow }
        )
      );
    },
    [dispatch, flow]
  );

  const goOverview = useCallback(
    (refresh?: boolean) => {
      history.replace(
        {
          pathname: generatePath(locRoutes.Dashboard, { id: locId }),
          search: `?type=${typeQuery}`
        },
        refresh ? { refresh: true } : undefined
      );
    },
    [history, locId, typeQuery]
  );

  const goList = useCallback(() => {
    history.replace(MainRoutes.LC_LISTS);
  }, [history]);

  const goRedirect = useCallback(
    (refresh?: boolean) => {
      locId ? goOverview(refresh ?? true) : goList();
    },
    [locId, goOverview, goList]
  );

  const goBack = useCallback(
    (revertMode?: (withData?: boolean) => void) => {
      if (formError) {
        formRef.current?.reset();
        dispatch(removeAllValidationError());
      }
      isEditMode ? revertMode?.(true) : goRedirect(false);
    },
    [formError, isEditMode, goRedirect, dispatch]
  );

  return useMemo(
    () => ({
      formId,
      formRef,
      formSubmit,
      onFormChange,
      onFormValidate,
      onFormSubmit,
      viewMode,
      editMode,
      goOverview,
      goList,
      goRedirect,
      goBack
    }),
    [
      formId,
      formRef,
      editMode,
      formSubmit,
      goBack,
      goList,
      goOverview,
      goRedirect,
      onFormChange,
      onFormValidate,
      onFormSubmit,
      viewMode
    ]
  );
};
