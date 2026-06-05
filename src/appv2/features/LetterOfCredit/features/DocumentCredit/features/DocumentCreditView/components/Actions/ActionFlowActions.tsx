import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Menu, Paragraph } from '@contour/ui-templates/components';
import { ChevronDown } from '@contour/ui-templates/icons';
import { useMemo, useRef } from 'react';
import { FlowApplicationDraft, UserParty } from 'src/types';
import { useFormExternalParty, useFormFlow } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useViewFormActions } from '../../hooks';

const ActionFlowActions = () => {
  const t = useAppI18nContext();
  const { flow, flowI18nKey } = useFormFlow();
  const { editMode } = useViewFormActions();
  const { isPartyExternal } = useFormExternalParty();
  const beneNotPresentModalRef = useRef<OneModalElement>();
  const isBeneficiaryExternalParty = isPartyExternal(UserParty.beneficiary);

  const items = useMemo(() => {
    switch (flow) {
      case FlowApplicationDraft.ISSUE_APPLICATION_EDIT:
        return [
          {
            label: t('button:applicationEditAndIssue'),
            onClick: () => {
              editMode(FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT);
            }
          },
          {
            label: t('button:applicationEditAndReturn'),
            onClick: () => {
              editMode(FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT);
            }
          }
        ];
      case FlowApplicationDraft.APPLICANT_RESPOND_FROM_BENEFICIARY:
      case FlowApplicationDraft.APPLICANT_RESPOND_FROM_ISSUING_BANK:
      case FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK:
        return [
          {
            label: t('button:applicationEditAndSendToBeneficiary'),
            onClick: () => {
              if (isBeneficiaryExternalParty) {
                beneNotPresentModalRef.current?.open();
                return;
              }
              editMode(
                FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_APPLICANT_EDIT
              );
            }
          },
          {
            label: t('button:applicationEditAndSubmitToIssuingbank'),
            onClick: () => {
              editMode(
                FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT
              );
            }
          }
        ];
      case FlowApplicationDraft.CONFIRMING_BANK_RESPOND:
        return [
          {
            label: t('button:adviseConfirm'),
            onClick: () => {
              editMode(
                FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION
              );
            }
          },
          {
            label: t('button:adviseNoConfirm'),
            onClick: () => {
              editMode(
                FlowApplicationDraft.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION
              );
            }
          }
        ];
      case FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND:
        return {
          label: t('button:applicationAdvise'),
          onClick: () => {
            editMode(FlowApplicationDraft.AVAILABLE_WITH_BANK_ADVISE);
          }
        };
      case FlowApplicationDraft.ADVISING_BANK_RESPOND:
        return {
          label: t('button:applicationAdvise'),
          onClick: () => {
            editMode(FlowApplicationDraft.ADVISING_BANK_ADVISE);
          }
        };
      default:
        return undefined;
    }
  }, [editMode, flow, isBeneficiaryExternalParty, t]);

  const props = useMemo(() => {
    switch (flow) {
      case FlowApplicationDraft.CONFIRMING_BANK_RESPOND:
      case FlowApplicationDraft.AVAILABLE_WITH_BANK_RESPOND:
      case FlowApplicationDraft.ADVISING_BANK_RESPOND:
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
