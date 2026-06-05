import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Menu, Button, Paragraph } from '@contour/ui-templates/components';
import { ChevronDown } from '@contour/ui-templates/icons';
import { useMemo, useRef } from 'react';
import { FlowAmendment, UserParty } from 'src/types';
import { useFormExternalParty, useFormFlow } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';

const ActionFlowActions = () => {
  const t = useAppI18nContext();
  const { flow, flowI18nKey } = useFormFlow();
  const { editMode } = useAmendViewFormActions();
  const { isPartyExternal } = useFormExternalParty();
  const beneNotPresentModalRef = useRef<OneModalElement>();
  const isBeneficiaryExternalParty = isPartyExternal(UserParty.beneficiary);

  const items = useMemo(() => {
    switch (flow) {
      case FlowAmendment.APPLICANT_NEGOTIATION_BY_APPLICANT:
      case FlowAmendment.APPLICANT_NEGOTIATION_BY_BENEFICIARY:
      case FlowAmendment.APPLICANT_RESPOND_BY_APPLICANT:
      case FlowAmendment.APPLICANT_RESPOND_BY_BENEFICIARY:
        return [
          {
            label: t('button:applicationEditAndSendToBeneficiary'),
            onClick: () => {
              if (isBeneficiaryExternalParty) {
                beneNotPresentModalRef.current?.open();
                return;
              }
              editMode(FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY);
            }
          },
          {
            label: t('button:applicationEditAndSubmitToIssuingbank'),
            onClick: () => {
              editMode(
                FlowAmendment.APPLICANT_UPDATE_AMENDMENT_TO_ISSUING_BANK
              );
            }
          }
        ];
      case FlowAmendment.NEW_CONFIRMING_BANK_RESPOND_AM:
        return [
          {
            label: t('button:adviseConfirm'),
            onClick: () => {
              editMode(
                FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_NEW_CONFIRMING_BANK
              );
            }
          },
          {
            label: t('button:adviseNoConfirm'),
            onClick: () => {
              editMode(
                FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_NEW_CONFIRMING_BANK
              );
            }
          }
        ];
      case FlowAmendment.NEW_AVAILABLE_WITH_BANK_RESPOND_AM:
        return {
          label: t('button:amendmentAdvise'),
          onClick: () => {
            editMode(FlowAmendment.BANK_ADVISE_NEW_AVAILABLE_WITH_BANK);
          }
        };
      case FlowAmendment.NEW_ADVISING_BANK_RESPOND_AM:
        return {
          label: t('button:amendmentAdvise'),
          onClick: () => {
            editMode(FlowAmendment.BANK_ADVISE_NEW_ADVISING_BANK);
          }
        };
      default:
        return undefined;
    }
  }, [editMode, flow, isBeneficiaryExternalParty, t]);

  const props = useMemo(() => {
    switch (flow) {
      case FlowAmendment.NEW_CONFIRMING_BANK_RESPOND_AM:
      case FlowAmendment.NEW_AVAILABLE_WITH_BANK_RESPOND_AM:
      case FlowAmendment.NEW_ADVISING_BANK_RESPOND_AM:
        return {
          primary: true
        };
      default:
        return undefined;
    }
  }, [flow]);

  return items ? (
    Array.isArray(items) ? (
      <>
        <Menu
          {...props}
          // eslint-disable-next-line react/prop-types
          icon={props?.primary ? <ChevronDown color="white" /> : undefined}
          label={t('button:dropdownActions', { context: flowI18nKey })}
          dropProps={{
            align: { top: 'bottom', right: 'right' }
          }}
          items={items}
        />
        <OneModal
          ref={beneNotPresentModalRef}
          containerProps={{ width: '560px' }}
          cancel={false}
        >
          {{
            header: t('title:externalBeneficiary', {
              productName: process.env.PRODUCT_NAME
            }),
            body: (
              <Paragraph fill>
                {t('text:externalParty', { context: 'Beneficiary' })}
              </Paragraph>
            ),
            action: (
              <Button
                label={t('button:backToPage')}
                onClick={() => {
                  beneNotPresentModalRef.current?.close();
                }}
              />
            )
          }}
        </OneModal>
      </>
    ) : (
      <Button {...props} {...items} />
    )
  ) : null;
};

export default ActionFlowActions;
