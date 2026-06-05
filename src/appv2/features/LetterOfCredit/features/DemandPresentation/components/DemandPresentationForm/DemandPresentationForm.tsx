import React from 'react';
import { OneMainForm } from '@contour/ui-templates';
import {
  ForwardedRef,
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';
import { useSelector } from 'react-redux';
import {
  Form,
  FormProps,
  FormElement,
  FormScrollSpy
} from 'src/appv2/components/Form';
import { useAppDispatch } from 'src/store';
import {
  DemandPresentationFormData,
  DemandPresentationContainer,
  DemandPresentationPreviewContainer,
  PresentationDetails
} from '../../core';
import { useAppI18nContext } from '../../i18n';
import {
  DemandPresentationBankAction,
  DemandPresentationBeneficiaryAction,
  didChangeFormData,
  formActivityLogsSelector,
  setFormData,
  setRecipient,
  showConfirmationModal,
  userActionSelector
} from '../../redux';
import Comments from './Panel/Comments';
import BankCoverLetter from './Panel/CoverLetter/Bank';
import BeneficiaryCoverLetter from './Panel/CoverLetter/Beneficiary';
import Document from './Panel/Document';
import Details from './Panel/Details';
import Declaration from './Panel/Declaration';
import ReasonForReturn from './Panel/ReasonForReturn';
import { useAlert, useTags, useTitle } from './hooks';
import { UserParty, UserPartyType } from 'src/types';
import { useIsCreateDP } from '../../hooks';
import ActivityLog from './Panel/ActivityLog';
import { colors, fontWeights } from 'src/app/ui/components/Variables';
import styled from 'styled-components';
import { Text } from '@contour/ui-templates/components';

export const Tags = styled(({ text, number, className, ...props }) => (
  <div {...props} className={className}>
    <Text size="xsmall" color={colors.functionalBlue}>
      {text}
    </Text>
    <Text size="xsmall" weight="bold" color={colors.functionalBlue}>
      {number}
    </Text>
  </div>
))`
  box-sizing: border-box;
  border-radius: 4px;
  display: flex;
  align-items: center;
  max-width: 100%;
  overflow: hidden;
  padding: 2px 8px;
  white-space: nowrap;
  text-overflow: ellipsis;
  gap: 4px;
  font-weight: ${fontWeights.regular};
  line-height: 18px;
  background: ${colors.bglightBlueLight};
`;

export const TagContainer = styled.div<{
  right?: string;
  left?: string;
  top?: string;
  bottom?: string;
}>`
  position: relative;
  right: ${({ right }) => (right ? right : '0px')};
  height: fit-content;
  left: ${({ left }) => (left ? left : '')};
  top: ${({ top }) => (top ? top : '')};
  bottom: ${({ bottom }) => (bottom ? bottom : '')};
`;

const useBankCoverLetters = (isSwiftToggle: boolean, preview?: boolean) =>
  useMemo(() => {
    const parties: UserPartyType[] = [
      UserParty.confirmingBank,
      UserParty.nominatedBank,
      UserParty.presentingBank
    ];
    return parties.map(party => (
      <BankCoverLetter
        key={party}
        bank={party}
        preview={preview}
        isSwiftToggle={isSwiftToggle}
      />
    ));
  }, [preview, isSwiftToggle]);

type NextPayloadHandler = (
  next: DemandPresentationFormData,
  valueDefault?: DemandPresentationFormData
) => DemandPresentationFormData;

const fieldChangeFormValueHandlers: {
  [key in keyof DemandPresentationFormData]: NextPayloadHandler;
} = {
  [PresentationDetails.nominatedBank]: (next, formValueDefault) => {
    const value = next[PresentationDetails.nominatedBank];
    const valueDefault = formValueDefault?.[PresentationDetails.nominatedBank];
    if (!valueDefault) {
      return next;
    }
    return {
      ...next,
      [PresentationDetails.nominatedBankAddress]:
        valueDefault === value
          ? formValueDefault[PresentationDetails.nominatedBankAddress]
          : null,
      [PresentationDetails.nominatedBankRefNo]:
        valueDefault === value
          ? formValueDefault[PresentationDetails.nominatedBankRefNo]
          : null
    };
  },
  [PresentationDetails.presentThrough]: (next, formValueDefault) => {
    const value = next[PresentationDetails.presentThrough];
    const valueDefault = formValueDefault?.[PresentationDetails.presentThrough];
    if (!valueDefault) {
      return next;
    }
    return {
      ...next,
      [PresentationDetails.presentThroughAddress]:
        valueDefault === value
          ? formValueDefault[PresentationDetails.presentThroughAddress]
          : undefined,
      [PresentationDetails.presentThroughRefNo]:
        valueDefault === value
          ? formValueDefault[PresentationDetails.presentThroughRefNo]
          : undefined
    };
  }
};

const useFormValueChangedHandler = (
  valueDefault?: DemandPresentationFormData
): FormProps<DemandPresentationFormData>['onChange'] => {
  const [dispatch] = useAppDispatch();
  const userAction = useSelector(userActionSelector);
  const isNewDP = useIsCreateDP();
  const isBeneficiaryEditingPresentation =
    userAction?.action === DemandPresentationBeneficiaryAction.editPresentation;
  return useCallback(
    (payload: DemandPresentationFormData, { touched }) => {
      if (isNewDP || isBeneficiaryEditingPresentation) {
        const recipient =
          payload[PresentationDetails.presentThrough] ||
          payload[PresentationDetails.nominatedBank];
        recipient && dispatch(setRecipient(recipient));
      }
      let nextFormData = { ...payload };
      if (touched) {
        let userDidTouch = false;
        nextFormData = Object.entries(touched).reduce(
          (formValue, [fieldKey, fieldTouched]) => {
            userDidTouch = userDidTouch || fieldTouched;
            const additionalPayloadHandler =
              fieldChangeFormValueHandlers[fieldKey];
            return additionalPayloadHandler
              ? additionalPayloadHandler(formValue, valueDefault)
              : formValue;
          },
          nextFormData
        );
        userDidTouch && dispatch(didChangeFormData(true));
      }
      dispatch(setFormData(nextFormData));
    },
    [isNewDP, isBeneficiaryEditingPresentation, dispatch, valueDefault]
  ) as Exclude<FormProps<DemandPresentationFormData>['onChange'], undefined>;
};

export type DemandPresentationFormProps = {
  readOnly?: boolean;
  preview?: boolean;
  edit?: boolean;
  data?: DemandPresentationFormData;
  dataDefault?: DemandPresentationFormData;
};

const DemandPresentationForm = forwardRef(
  (
    {
      data,
      dataDefault,
      edit,
      preview,
      readOnly: readOnlyProps
    }: DemandPresentationFormProps,
    ref: ForwardedRef<FormElement>
  ) => {
    const [dispatch] = useAppDispatch();
    const t = useAppI18nContext();
    const [isSwiftToggle, setIsSwiftToggle] = useState(false);
    const activityLog = useSelector(formActivityLogsSelector);
    const handleFormValueChanged = useFormValueChangedHandler(dataDefault);
    const handleFormSubmit = useCallback(() => {
      dispatch(showConfirmationModal());
    }, [dispatch]);
    const [formErrors, setFormErrors] = useState<Record<string, any>>({});
    const handleFormValidation = useCallback(
      ({ errors }: { errors: Record<string, any> }) => {
        setFormErrors(errors);
      },
      []
    );
    const userAction = useSelector(userActionSelector);
    const hasUserAction = !!userAction;
    const hasFormErrors = Object.keys(formErrors).length > 0;
    useEffect(() => {
      !hasUserAction && hasFormErrors && setFormErrors(() => ({}));
    }, [hasUserAction, hasFormErrors]);
    const container = useMemo(
      () =>
        preview
          ? DemandPresentationPreviewContainer
          : DemandPresentationContainer,
      [preview]
    );
    const readOnly = preview || readOnlyProps;
    const title = useTitle({ preview, readOnly, editing: edit });
    const tags = useTags(preview, edit);
    const alert = useAlert(preview, formErrors);
    const bankCoverLetters = useBankCoverLetters(isSwiftToggle, preview);
    const formMessages = useMemo(
      () => ({
        required: t('validation', {
          context:
            userAction?.action ===
            DemandPresentationBankAction.returnPresentation
              ? 'returnPresentationReasonRequired'
              : 'required'
        })
      }),
      [t, userAction?.action]
    );

    const toggleSwift = () => {
      setIsSwiftToggle(prev => !prev);
    };

    return (
      <OneMainForm
        alert={alert}
        id={container}
        tags={tags}
        title={title}
        sticky
      >
        {{
          nav: !preview && (
            <FormScrollSpy
              header={t('title', { context: 'formNav' })}
              container={container}
              toggleSwift={toggleSwift}
              isSwiftToggle={isSwiftToggle}
            />
          ),
          main: (
            <Form
              ref={ref}
              messages={formMessages}
              noSpy={preview}
              readOnly={readOnly}
              value={data}
              valueDefault={dataDefault}
              onChange={handleFormValueChanged}
              onSubmit={handleFormSubmit}
              onValidate={handleFormValidation}
            >
              <ReasonForReturn preview={preview} />
              <Details preview={preview} isSwiftToggle={isSwiftToggle} />
              {bankCoverLetters}
              <BeneficiaryCoverLetter />
              <Document preview={preview} />
              <Declaration />
              {!preview && <Comments />}
              {activityLog.length ? <ActivityLog /> : null}
            </Form>
          )
        }}
      </OneMainForm>
    );
  }
);

export default DemandPresentationForm;
