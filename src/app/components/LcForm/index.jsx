import { compose } from '@reduxjs/toolkit';
import Currency from 'Components/Common/Currency';
import { SelectField, TextField } from 'Components/Common/Field';
import Textbox from 'Components/Common/Textbox';
import Tolerance from 'Components/Common/Tolerance';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import AvailableBySection from 'Components/LcForm/sections/AvailableBySection';
import {
  cloneDeep,
  get,
  isDate,
  isEmpty,
  isEqual,
  isNil,
  isObject,
  merge,
  setWith
} from 'lodash';
import { EnumPipe, LcPipe, nameParser } from 'Pipes';
import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import {
  classNames,
  diffLC,
  formHeaderService,
  httpService,
  lcService,
  Logger,
  prepareLCForm,
  toastService,
  userService
} from 'Services';
import styled from 'styled-components';
import { $expose, diffTolerance, filterNumbersOnly, toUUID } from 'Tools';
import { format } from 'Wrappers/datefns';
import featureToggle from 'src/appv2/featureToggle';
import { isVersionCompatible, Feature } from 'src/appv2/utils/version';

import {
  AMENDMENT_FORM_NAME_LIST,
  AMENDMENT_STATUS
} from '../../constant/DCAmendment';
import { DC_APPLICATION_DRAFT_FLOW } from '../../../appv2/constant/DCApplication';
import { defaultPlaceHolder } from '../../constant/Select';
import { USER_ROLE } from '../../../appv2/constant/User';
import FieldUpdatedIcon from '../../features/DCAmendment/Overview/components/FieldUpdatedIcon';
import { FeatureVersionType } from '../../../appv2/featureVersion';
import modalService from '../../services/modal.service';
import LocAmendUtils from '../../utils/dcAmendment/LocAmendUtils';
import {
  dateStringToLocalDateTime,
  dateTimeToDateString,
  timestampToDateStringWithTimezone
} from '../../wrappers/datefns';
import Accordion from '../Common/Accordion';
import {
  getVersionsFromMap,
  isFeatureAvailable,
  getLowestCordaVersion
} from '../Common/BackwardCompatible';
import FieldHintIcon from '../Common/FieldHintIcon';
import { FieldHintWrapper } from '../Common/FieldHintWrapper';
import SaveTemplateModal from '../Common/Modal/SaveTemplateModal';
import TemplateNotFoundModal from '../Common/Modal/TemplateNotFoundModal';
import SectionSeparator from '../Common/SectionSeparator';
import Select from '../Common/Select';

import { AnyBankOption } from './constant';
import LCCancellationAction from './LCCancellationAction';
import RequiredDocumentsInput from './RequiredDocumentsInput';
import AttachmentSection from './sections/AttachmentSection';
import { isTypeCreditsArrayField } from './sections/AvailableBySection/utils';
import { setBNOCacheStatus } from 'src/appv2/modules/app';
import {
  transportTypeToI18nKeyMap,
  DOCUMENT_TYPE
} from '../../constant/DocumentType';
import { isPartyCompatibleWithContractVersion } from 'src/appv2/utils/version';
import {
  currentIdentitySelector,
  identityMapSelector
} from 'src/appv2/modules/identity';
import { cordaVersionMapSelector } from 'src/appv2/modules/identity';

const I18N_KEY_OPTIONAL = 'common.label.optional';

class LcForm extends React.Component {
  constructor(props) {
    super(props);
    const isOtherApplicableAvailable = this.isOtherApplicable(
      props?.content.parties,
      props?.content.typeCredits,
      props?.cordaVersionMap,
      props?.contractVersion
    );
    this.state = {
      form: this.props.form,
      formInput: Object.assign(
        LcPipe.initForm(),
        cloneDeep(this.props.content)
      ),

      canCreate: false,
      canEdit: false,
      updateForm: false,
      review: true,
      highlightChanges: false,
      originalFormInput: {},
      amendmentHistory: this.props.amendmentHistory,
      isDraft: this.props.isDraft,
      displayTransformDocOptions: false,
      applicableRulesOptions: [],
      isOtherApplicableAvailable: isOtherApplicableAvailable,

      isSectionOpenMap: {
        corporates: true,
        banks: true,
        keyTerms: true,
        shippingDetails: true,
        documentDetails: true,
        supplementaryMaterials: true,
        attachments: true,
        all: true
      },
      applicableRulesOptionsFiltered: [],
      amendments: [],
      amendmentDOM: null,
      amendmentDOMWillUpdate: false
    };

    this.renderAmendmentDOMTimeout = -1;

    lcService.setLc(this.state.formInput);

    $expose('lcForm', this);
  }

  async componentDidMount() {
    const { dispatch, currentIdentity } = this.props;
    const userRole = userService.currentRole;
    const identity = userService.identity;
    const { bnoCacheStatus, ...state } = await prepareLCForm();

    dispatch(setBNOCacheStatus(bnoCacheStatus));

    const permittedIssuingBankOptions =
      Array.isArray(state.permittedIssuingBankOptions) &&
      state.permittedIssuingBankOptions.length === 0
        ? [get(this.state.formInput, 'parties.issuer')]
        : state.permittedIssuingBankOptions;

    let lcCancellationId;
    if (
      userService.currentRole === USER_ROLE.issuingBank &&
      this.props.appLinId
    ) {
      const lcCancellationResult = await httpService.canCancelLc(
        this.props.appLinId
      );
      lcCancellationId = lcCancellationResult?.id;
    }

    this.setState({
      ...state,
      allBankOptions: get(state, 'bankOptions', []).map(bank => ({
        value: bank,
        label: nameParser.beautify(bank)
      })),
      beneficiaryOptions: (state.beneficiaryOptions || [])
        .filter(party => party !== identity)
        .map(party => ({ value: party, label: nameParser.beautify(party) })),
      issuerBankOptions: permittedIssuingBankOptions.map(bank => ({
        value: bank,
        label: nameParser.beautify(bank)
      })),
      advisingBankOptions: (state.bankOptions || []).map(bank => ({
        value: bank,
        label: nameParser.beautify(bank)
      })),
      availableWithBankOptions: (state.bankOptions || []).map(bank => ({
        value: bank,
        label: nameParser.beautify(bank)
      })),
      confirmingBankOptions: (state.bankOptions || []).map(bank => ({
        value: bank,
        label: nameParser.beautify(bank)
      })),
      originalFormInput: merge(this.state.originalFormInput, this.props.origin), // don't forget the deep clone Jacky, jesus....
      lcCancellationId
    });

    // VTX-6205 Child Identity supports only parties version 8 and above
    // TODO remove filter once all the parties are upgraded
    if (this.isChildIdentity(currentIdentity))
      this.setCompatibleBeneficiaryOptions();

    const transportDocIndex = this.state.formInput.documentsRequired.findIndex(
      x => x.documentType === 'TRANSPORT_DOCUMENT'
    );
    if (transportDocIndex > -1) {
      this.setState({
        displayTransformDocOptions: true
      });
    }

    switch (this.state.form) {
      case 'applicantApply':
        this.setState({
          canCreate: true,
          formInput: {
            ...this.state.formInput,
            applicableRules: 'EUCP_LATEST_VERSION',
            documentsRequired: [
              {
                documentType: DOCUMENT_TYPE.INVOICE
              }
            ]
          }
        });
        this.loadDraftAndOrTemplate();
        break;
      case 'template':
        this.setState({
          canCreate: true
        });
        this.loadTemplate();
        break;

      case 'applicantReview':
        this.setState({
          canCreate: false,
          canEdit: false,
          highlightChanges: true
        });
        this.renderAmendment();
        break;

      case 'applicantApprove':
      case 'beneficiaryApprove':
        this.setState({
          canCreate: false,
          canEdit: false,
          highlightChanges: true,
          amendmentDOMWillUpdate: true
        });
        this.renderAmendment();
        break;

      case AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName:
      case AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName:
      case AMENDMENT_STATUS.EDIT_APPLICANT.formName:
      case AMENDMENT_STATUS.EDIT_BENEFICIARY.formName:
        this.setState({
          canEdit: true,
          highlightChanges: true,
          amendmentDOMWillUpdate: true
        });
        this.renderAmendment();
        break;

      case AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK_INPUT.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITH_CONFIRMATION_INPUT
        .formName:
      case AMENDMENT_STATUS
        .ENDORSEMENT_CONFIRMING_BANK_WITHOUT_CONFIRMATION_INPUT.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK_INPUT.formName:
      case AMENDMENT_STATUS.NEGOTIATION_APPLICANT.formName:
      case AMENDMENT_STATUS.NEGOTIATION_BENEFICIARY.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_PREV_CONFIRMING_BANK.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK.formName:
      case AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK.formName:
      case AMENDMENT_STATUS.CONCLUSION.formName:
      case AMENDMENT_STATUS.VIEW.formName:
        this.setState({
          highlightChanges: true,
          amendmentDOMWillUpdate: true
        });
        this.renderAmendment();
        break;

      case 'draftEdit':
        if (
          this.props.draftActionFlow ===
            DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION ||
          this.props.draftActionFlow ===
            DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_TO_ISSUING_BANK
        ) {
          this.setState({
            canEdit: true,
            originalFormInput: LcPipe.toForm(this.props.originalData.props)
          });
        } else if (
          this.props.draftActionFlow !==
          DC_APPLICATION_DRAFT_FLOW.DISCARD_APPLICATION
        ) {
          this.setState({
            canCreate: true,
            originalFormInput: LcPipe.toForm(this.props.originalData.props)
          });
        }
        break;

      case 'beneficiaryDraftEdit':
        if (get(this.props.originalData, 'beneficiaryResponse') === 'EDIT') {
          this.setState({
            canCreate: false,
            canEdit: true,
            highlightChanges: true,
            originalFormInput: LcPipe.toForm(this.props.originalData.props)
          });
        } else {
          this.setState({
            canCreate: false,
            canEdit: false,
            highlightChanges: false
          });
        }
        break;

      case 'issuingBankDraftEdit':
        if (this.props.isFlexibleWorkflow) {
          this.setState({
            canEdit: true,
            originalFormInput: LcPipe.toForm(this.props.originalData.props)
          });
        }
        break;

      case 'draftView':
      case 'draftVerify':
      case 'draftApprove':
        if (
          this.props.draftActionFlow &&
          this.props.draftActionFlow.indexOf('LOCAmendmentFlow') > -1
        ) {
          this.setState({
            highlightChanges: true,
            amendmentDOMWillUpdate: true,
            canCreate: false,
            canEdit: false
          });
          this.renderAmendment();
        } else if (userRole === 'applicant' || userRole === 'beneficiary') {
          this.setState({
            formInput: LcPipe.toForm(this.props.originalData.props),
            originalFormInput: this.props.content,
            highlightChanges: true
          });
        }
        break;

      case 'issuingBankIssue_flexibleWorkflowView':
        this.props.onFormInputChange(this.state.formInput);
        break;
      case 'issuingBankIssue':
        this.props.onFormInputChange(this.state.formInput);
        this.setState({
          canCreate: false,
          canEdit: this.props.isFlexibleWorkflow,
          highlightChanges: this.state.form === 'issuingBankIssue'
        });
        break;
      case 'confirmingBankConfirm':
      case 'availableWithBankAdvise':
      case 'advisingBankAdvise':
        this.props.onFormInputChange(this.state.formInput);
        this.setState({
          canCreate: false,
          canEdit: false,
          highlightChanges: this.state.form === 'issuingBankIssue'
        });
        break;
      case 'advisingBankConfirmAndAdvise':
        this.props.onFormInputChange(this.state.formInput);
        break;

      default:
        this.setState({
          canCreate: false,
          canEdit: false,
          highlightChanges: false
        });
    }

    if (
      userService.currentRole === USER_ROLE.beneficiary &&
      this.props.appLinId
    ) {
      // only load DP WIP draft when the map is empty or all amendments don't have actions for bene
      const locAmendList = LocAmendUtils.convertLocAmendMapToList(
        this.props.locAmendMap
      );
      if (
        !this.props.locAmendMap ||
        (locAmendList.length > 0 &&
          locAmendList.every(locAmend => {
            const hasPartyAction =
              userService.isMaker() &&
              LocAmendUtils.getNextResponseParty(locAmend) ===
                userService.getIdentity();
            const hasPendingDraft = get(
              locAmend,
              'drafts[0].action.validatedBy'
            );
            return !(hasPartyAction || hasPendingDraft);
          }))
      ) {
        const dpDraft = await httpService.loadAutosave(this.props.appLinId);
        if (dpDraft) {
          this.props.history.push(
            `/ui/requests/lc/${this.props.appLinId}/dps/true`
          );
        }
      }
    }
  }

  // To identify non default non legacy child identity
  isChildIdentity = identity => identity?.party !== identity?.parentParty;

  // VTX-6205: Filter the Banks for multiIdentity Support
  // TODO remove once all the parties are upgraded to 8.0.0
  filterBanksForMultiIdentityCompatibility(banks) {
    const getCordaVersion = party =>
      this.props.cordaVersionMap?.get(party)?.cordappVersion;
    const beneficiary = get(this.state, 'formInput.parties.beneficiary');
    const applicant = get(this.state, 'formInput.parties.applicant');
    const memberMap = this.props.memberMap;
    if (
      !isVersionCompatible(
        Feature.MultiIdentity,
        getCordaVersion(beneficiary)
      ) ||
      !isVersionCompatible(Feature.MultiIdentity, getCordaVersion(applicant))
    ) {
      return banks.filter(
        ({ value }) => !this.isChildIdentity(memberMap?.get(value))
      );
    } else if (
      this.isChildIdentity(memberMap.get(beneficiary)) ||
      this.isChildIdentity(memberMap.get(applicant))
    ) {
      return banks.filter(({ value }) =>
        isVersionCompatible(Feature.MultiIdentity, getCordaVersion(value))
      );
    }
    return banks;
  }

  setCompatibleBeneficiaryOptions() {
    this.setState({
      beneficiaryOptions: this.state.beneficiaryOptions?.filter(({ value }) => {
        return isVersionCompatible(
          Feature.MultiIdentity,
          this.props.cordaVersionMap?.get(value)?.cordappVersion
        );
      })
    });
  }

  componentDidUpdate() {
    this.renderAmendment();
  }

  componentWillUnmount() {
    formHeaderService.dispatch('RESET_SECTION_TOGGLE');
    toastService.reset();
  }

  UNSAFE_componentWillUpdate(nextProps, nextState) {
    if (nextState.updateForm && !this.state.canEdit) {
      if (typeof this.props.onFormInputChange === 'function') {
        this.props.onFormInputChange(this.state.formInput);
        this.setState({
          updateForm: false
        });
      }
    }

    if (
      nextProps?.content?.parties !== this.props?.content?.parties ||
      nextProps?.content?.typeCredits !== this.props?.content?.typeCredits ||
      nextProps?.cordaVersionMap !== this.props?.cordaVersionMap ||
      nextProps?.contractVersion !== this.props?.contractVersion
    ) {
      const isOtherApplicableAvailable = this.isOtherApplicable(
        nextProps?.content.parties,
        nextProps?.content.typeCredits,
        nextProps?.cordaVersionMap,
        nextProps?.contractVersion
      );
      this.setState({ isOtherApplicableAvailable });
    }
    if (
      nextState?.isOtherApplicableAvailable !==
        this.state.isOtherApplicableAvailable ||
      nextState?.applicableRulesOptions !== this.state.applicableRulesOptions
    ) {
      if (nextState?.isOtherApplicableAvailable) {
        this.setState({
          applicableRulesOptionsFiltered: nextState?.applicableRulesOptions.map(
            it => `[APPLICABLE_RULES]${it}`
          )
        });
      } else {
        this.setState({
          applicableRulesOptionsFiltered: nextState?.applicableRulesOptions
            .filter(it => it != 'OTHER')
            .map(it => `[APPLICABLE_RULES]${it}`)
        });
      }
    }
  }

  isOtherApplicable(parties, typeCredits, cordaVersionMap, contractVersion) {
    const drawees = typeCredits
      ?.map(item => item.availableCreditsProps?.drawee)
      .filter(value => !!value);
    const allParties = [...Object.values(parties), ...(drawees ? drawees : [])];
    const versions = getVersionsFromMap(allParties, cordaVersionMap);
    return isFeatureAvailable(
      FeatureVersionType.OTHER_APPLICABLERULE,
      contractVersion,
      versions
    );
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.allowReset) {
      this.setState({
        formInput: cloneDeep(this.props.content)
      });
      this.props.reset(false);
    }

    // sync state with props when it's in AMENDMENT_STATUS.VIEW
    if (
      nextProps.form === AMENDMENT_STATUS.VIEW.formName &&
      this.props.content !== nextProps.content
    ) {
      this.setState({
        formInput: nextProps.content,
        amendmentDOMWillUpdate: true
      });
      this.renderAmendment();
    }

    if (nextProps.form !== this.state.form || nextProps.form === 'draftEdit') {
      this.setState({
        form: nextProps.form,
        updateForm: false
      });

      switch (nextProps.form) {
        case 'applicantApply':
          this.setState({
            canCreate: true,
            formInput: {
              ...this.state.formInput,
              applicableRules: 'EUCP_LATEST_VERSION'
            }
          });
          break;
        case 'template':
          this.setState({
            canCreate: true
          });
          break;

        case 'applicantReview':
          this.setState({
            canCreate: false,
            canEdit: false,
            highlightChanges: true
          });
          this.renderAmendment();
          break;

        case 'applicantApprove':
        case 'beneficiaryApprove':
          this.setState({
            highlightChanges: true,
            canCreate: false,
            canEdit: false,
            amendmentDOMWillUpdate: true
          });
          this.renderAmendment();
          break;

        case 'applicantEdit':
        case 'beneficiaryEdit':
          this.props.onFormInputChange(this.state.formInput);
          this.setState({
            canEdit: true,
            highlightChanges: true,
            originalFormInput: LcPipe.toForm(this.props.originalData.props)
          });
          break;

        case AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName:
        case AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName:
        case AMENDMENT_STATUS.EDIT_APPLICANT.formName:
        case AMENDMENT_STATUS.EDIT_BENEFICIARY.formName:
          this.setState({
            highlightChanges: true,
            canEdit: true
          });
          break;
        case AMENDMENT_STATUS.VIEW.formName:
        case `${AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName}:preview`:
        case `${AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName}:preview`:
          this.setState({
            highlightChanges: true,
            canCreate: false,
            canEdit: false
          });
          break;

        case 'draftEdit':
          if (
            this.props.draftActionFlow ===
              DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION ||
            this.props.draftActionFlow ===
              DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_TO_ISSUING_BANK
          ) {
            this.setState({
              canEdit: true
            });
          } else if (
            this.props.draftActionFlow !==
            DC_APPLICATION_DRAFT_FLOW.DISCARD_APPLICATION
          ) {
            this.setState({
              canCreate: true
            });
          }
          break;
        case 'beneficiaryDraftEdit':
          if (get(this.props.originalData, 'beneficiaryResponse') === 'EDIT') {
            this.setState({
              canEdit: true
            });
          }
          break;
        case 'issuingBankDraftEdit':
          if (this.props.isFlexibleWorkflow) {
            this.setState({
              canEdit: true
            });
          }
          break;

        case 'lcFormComment':
          this.props.onFormInputChange(this.state.formInput);
          break;

        case 'issuingBankIssue:preview':
          if (this.props.isFlexibleWorkflow) {
            this.setState({
              highlightChanges: true
            });
          } else {
            this.setState({
              canCreate: false,
              canEdit: false,
              highlightChanges: false
            });
          }
          break;

        case 'issuingBankIssue_flexibleWorkflowView':
          this.setState({
            canCreate: false,
            canEdit: false,
            highlightChanges: true,
            amendmentDOMWillUpdate: true
          });
          this.renderAmendment();
          break;
        case 'issuingBankIssue':
          this.setState({
            canCreate: false,
            canEdit: this.props.isFlexibleWorkflow,
            highlightChanges: nextProps.form === 'issuingBankIssue'
          });
          break;
        case 'confirmingBankEditWithConfirmation':
        case 'confirmingBankEditWithoutConfirmation':
        case 'availableWithBankEdit':
        case 'advisingBankEdit':
          this.setState({
            canCreate: false,
            canEdit: false,
            highlightChanges: nextProps.form === 'issuingBankIssue'
          });
          break;
        default:
          this.setState({
            canCreate: false,
            canEdit: false,
            highlightChanges: false
          });
      }
    }
  }

  getImportExportSplitAllowed = () =>
    isVersionCompatible(Feature.ImportExportSplit, this.getContractVersion());

  getTitle = () => {
    const { t } = this.props;

    if (this.props.formHeader) {
      // TODO: use t
      return this.props.formHeader;
    }

    const form = get(this.state, 'form', '').split(':')[0];

    switch (form) {
      case 'applicantApply':
        return t('components.LcForm.label.createDcRequest');

      case AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName:
      case AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName:
        return t('components.LcForm.label.amendDc');

      case 'applicantEdit':
      case 'beneficiaryEdit':
        return t('components.LcForm.label.updateDc');
      default:
        return t('common.LcForm.label.dcDetails');
    }
  };

  getContractVersion = () => {
    const allParties = [...Object.values(this.state.formInput.parties)];
    let versionMin = getLowestCordaVersion(
      allParties,
      this.props.cordaVersionMap
    );
    return this.props.contractVersion ?? versionMin;
  };

  onShipmentChange = value => {
    this.onValueChange(null, {
      shipment: value,
      ...(value === 'LATEST_DATE_OF_SHIPMENT' && {
        shipmentPeriod: null,
        lastShipmentDate: null
      }),
      ...(value === 'SHIPMENT_PERIOD' && {
        lastShipmentDate: null,
        shipmentPeriod: null
      })
    });
  };

  onPartiesChange = (path, value) => {
    //Reset applicableRules when have a party is old version
    if (value == null) return;
    let partyVersions = [this.props.cordaVersionMap.get(value)?.cordappVersion];

    const isOtherApplicableAvailable = isFeatureAvailable(
      FeatureVersionType.OTHER_APPLICABLERULE,
      this.state?.contractVersion,
      partyVersions
    );
    if (
      this.state.formInput.applicableRules == 'OTHER' &&
      !isOtherApplicableAvailable
    ) {
      this.onValueChange('applicableRules', 'EUCP_LATEST_VERSION');
    }
  };

  onDraweesChange = value => {
    if (value == null) return;
    const typeCredits = value.typeCredits;
    const drawees = typeCredits
      ?.map(item => item.availableCreditsProps?.drawee)
      .filter(value => !!value);
    let partyVersions = drawees?.map(
      x => this.props.cordaVersionMap.get(x)?.cordappVersion
    );

    const isOtherApplicableAvailable = isFeatureAvailable(
      FeatureVersionType.OTHER_APPLICABLERULE,
      this.state?.contractVersion,
      partyVersions
    );
    if (
      this.state.formInput.applicableRules == 'OTHER' &&
      !isOtherApplicableAvailable
    ) {
      this.onValueChange('applicableRules', 'EUCP_LATEST_VERSION');
    }
  };

  onInputChange = (path, event) => {
    event.persist();
    this.onValueChange(path, event.target.value);
  };

  changeFile = files => {
    const nextFormInput = {
      ...this.state.formInput,
      attachments: files
    };
    this.setState({
      formInput: nextFormInput
    });
    this.props.onFileChange(files);
  };

  resetOtherApplicableRules() {
    this.setState(state => {
      const formInput = state.formInput;
      formInput.otherApplicableRules = '';
      return { formInput };
    });
  }

  onValueChange = (path, value) => {
    if (path === 'applicableRules' && value !== 'OTHER') {
      this.resetOtherApplicableRules();
    }
    this.setState(
      prevState => {
        let update = !path ? value : setWith({}, path, value, {});

        if (path && path.includes('parties.')) {
          update = {
            parties: {
              ...get(prevState.formInput, 'parties', {}),
              ...update.parties
            }
          };
        }
        if (path && path.includes('partyAddresses.')) {
          update = {
            partyAddresses: {
              ...get(prevState.formInput, 'partyAddresses', {}),
              ...update.partyAddresses
            }
          };
        }
        lcService.updateAmendment({ current: update });

        const nextFormInput = {
          ...prevState.formInput,
          ...update
        };

        return {
          formInput: nextFormInput,
          updateForm: true,
          amendmentDOMWillUpdate: true
        };
      },
      () =>
        typeof this.props.onFormInputChange === 'function' &&
        this.props.onFormInputChange(this.state.formInput)
    );
  };

  onTypeCreditsChange = value => {
    this.onValueChange(null, value);
    this.onDraweesChange(value);
  };

  // Determine if current form input is in 7.0's import-export split scenario
  isImportExportSplitScenario = formInput => {
    return formInput
      ? // Scenario 1 should not be required
        // Issuing === advising is not part of import-export split
        // Scenario 2 || 3, main condition is that nominated same as issuing
        formInput.parties?.availableWithBank &&
          formInput.parties?.availableWithBank === formInput.parties?.issuer
      : false;
  };

  handleImportExportSplitIncompatibility = partyVersion => {
    // Case where banks field are already filled, and user changes the beneficiary that
    // does not support import-export split: reset the issuer field to prevent backward import-export split scenario
    const isImportExportSplit = this.isImportExportSplitScenario(
      this.state.formInput
    );

    const partySupportsImportExportSplit = partyVersion
      ? isVersionCompatible(Feature.ImportExportSplit, partyVersion)
      : false;
    const willBeIncompatible =
      isImportExportSplit && !partySupportsImportExportSplit;
    if (willBeIncompatible) {
      this.onPartiesChange('parties.availableWithBank', null);
      this.onValueChange('parties.availableWithBank', null);
      this.onValueChange('partyAddresses.availableWithBank', null);
      this.onValueChange('availableWithBankSWIFTBIC', null);
      this.onValueChange('availableWithBankLegalName', null);
    }
  };
  resetBanks = () => {
    // Issuing Bank
    this.onValueChange('parties.issuer', null);
    this.onValueChange('partyAddresses.issuer', null);
    this.onValueChange('issuingBankSWIFTBIC', null);
    this.onValueChange('issuingBankLegalName', null);

    // Advising Bank
    this.onValueChange('parties.advisingBank', null);
    this.onValueChange('partyAddresses.advisingBank', null);
    this.onValueChange('advisingBankSWIFTBIC', null);
    this.onValueChange('advisingBankLegalName', null);

    // Confirming Bank
    this.onValueChange('parties.confirmingBank', null);
    this.onValueChange('partyAddresses.confirmingBank', null);
    this.onValueChange('confirmingBankSWIFTBIC', null);
    this.onValueChange('confirmingBankLegalName', null);

    // AvailableWith Bank
    this.onValueChange('parties.availableWithBank', null);
    this.onValueChange('partyAddresses.availableWithBank', null);
    this.onValueChange('availableWithBankSWIFTBIC', null);
    this.onValueChange('availableWithBankLegalName', null);
  };
  handleBeneficiaryChange = beneficiary => {
    // Clear the banks selected
    if (beneficiary !== get(this.state, 'formInput.parties.beneficiary'))
      this.resetBanks();

    const beneficiaryMetadata =
      this.props.memberMap?.get(beneficiary)?.membershipMetadata;
    const beneficiaryVersion =
      this.props.cordaVersionMap?.get(beneficiary)?.cordappVersion;

    this.onPartiesChange('parties.beneficiary', beneficiary);
    this.onValueChange('parties.beneficiary', beneficiary);

    this.onPartiesChange('parties.counterparty', beneficiary);
    this.onValueChange('parties.counterparty', beneficiary);

    this.onValueChange(
      'partyAddresses.beneficiary',
      beneficiaryMetadata?.address
    );
    this.onValueChange(
      'beneficiaryIdentifierType',
      beneficiaryMetadata?.otherIdentifierType
    );
    this.onValueChange('beneficiaryLEI', beneficiaryMetadata?.aliases?.LEI);
    this.onValueChange(
      'beneficiarySWIFTBEI',
      beneficiaryMetadata?.aliases?.SWIFT_BEI
    );
    this.onValueChange('beneficiaryLegalName', beneficiaryMetadata?.legalName);

    this.handleImportExportSplitIncompatibility(beneficiaryVersion);
  };

  handleIssuingBankChange = issuingBank => {
    const issuingBankMetadata =
      this.props.memberMap?.get(issuingBank)?.membershipMetadata;
    const advisingBank = get(this.state, 'formInput.parties.advisingBank');
    const availableWithBank = get(
      this.state,
      'formInput.parties.availableWithBank'
    );

    this.onPartiesChange('parties.issuer', issuingBank);
    this.onValueChange('parties.issuer', issuingBank);
    this.onValueChange('partyAddresses.issuer', issuingBankMetadata?.address);
    this.onValueChange(
      'issuingBankSWIFTBIC',
      issuingBankMetadata?.aliases?.SWIFT_BIC
    );
    this.onValueChange('issuingBankLegalName', issuingBankMetadata?.legalName);

    if (
      !!issuingBank &&
      [availableWithBank, advisingBank].includes(issuingBank)
    ) {
      this.onValueChange('confirmation', 'WITHOUT');

      this.onPartiesChange('parties.confirmingBank', null);
      this.onValueChange('parties.confirmingBank', null);
      this.onValueChange('partyAddresses.confirmingBank', null);
      this.onValueChange('confirmingBankSWIFTBIC', null);
      this.onValueChange('confirmingBankLegalName', null);

      this.onPartiesChange('parties.availableWithBank', null);
      this.onValueChange('parties.availableWithBank', null);

      this.onValueChange('partyAddresses.availableWithBank', null);
      this.onValueChange('availableWithBankSWIFTBIC', null);
      this.onValueChange('availableWithBankLegalName', null);
    }
  };

  handleAdvisingBankChange = advisingBank => {
    const advisingBankMetadata =
      this.props.memberMap?.get(advisingBank)?.membershipMetadata;
    const issuingBank = get(this.state, 'formInput.parties.issuer');

    this.onPartiesChange('parties.advisingBank', advisingBank);
    this.onValueChange('parties.advisingBank', advisingBank);

    this.onValueChange(
      'partyAddresses.advisingBank',
      advisingBankMetadata?.address
    );
    this.onValueChange(
      'advisingBankSWIFTBIC',
      advisingBankMetadata?.aliases?.SWIFT_BIC
    );
    this.onValueChange(
      'advisingBankLegalName',
      advisingBankMetadata?.legalName
    );

    if (advisingBank === issuingBank && !!advisingBank) {
      this.onValueChange('confirmation', 'WITHOUT');

      this.onPartiesChange('parties.confirmingBank', null);
      this.onValueChange('parties.confirmingBank', null);

      this.onValueChange('partyAddresses.confirmingBank', null);
      this.onValueChange('confirmingBankSWIFTBIC', null);
      this.onValueChange('confirmingBankLegalName', null);

      this.onPartiesChange('parties.availableWithBank', null);
      this.onValueChange('parties.availableWithBank', null);

      this.onValueChange('partyAddresses.availableWithBank', null);
      this.onValueChange('availableWithBankSWIFTBIC', null);
      this.onValueChange('availableWithBankLegalName', null);
    } else {
      this.handleImportExportSplitIncompatibility(
        this.props.cordaVersionMap?.get(advisingBank)?.cordappVersion
      );
    }
  };

  handleConfirmationInstructionsChange = confirmationInstructions => {
    if (['WITH', 'MAY_ADD'].includes(confirmationInstructions)) {
      this.onValueChange('confirmation', confirmationInstructions);
    } else if (['WITHOUT'].includes(confirmationInstructions)) {
      this.onValueChange('confirmation', confirmationInstructions);
      this.onValueChange('parties.confirmingBank', null);

      this.onPartiesChange('parties.confirmingBank', null);
      this.onValueChange('partyAddresses.confirmingBank', null);

      this.onValueChange('confirmingBankSWIFTBIC', null);
      this.onValueChange('confirmingBankLegalName', null);
    }
  };

  handleConfirmingBankChange = confirmingBank => {
    const confirmingBankMetadata =
      this.props.memberMap?.get(confirmingBank)?.membershipMetadata;

    this.onPartiesChange('parties.confirmingBank', confirmingBank);
    this.onValueChange('parties.confirmingBank', confirmingBank);

    this.onValueChange(
      'partyAddresses.confirmingBank',
      confirmingBankMetadata?.address
    );
    this.onValueChange(
      'confirmingBankSWIFTBIC',
      confirmingBankMetadata?.aliases?.SWIFT_BIC
    );
    this.onValueChange(
      'confirmingBankLegalName',
      confirmingBankMetadata?.legalName
    );
  };

  handleAvailableWithBankChange = availableWithBank => {
    const availableWithBankMetadata =
      this.props.memberMap?.get(availableWithBank)?.membershipMetadata;
    const issuingBank = get(this.state, 'formInput.parties.issuer');

    this.onPartiesChange('parties.availableWithBank', availableWithBank);
    this.onValueChange('parties.availableWithBank', availableWithBank);

    this.onValueChange(
      'partyAddresses.availableWithBank',
      availableWithBankMetadata?.address ?? null
    );
    this.onValueChange(
      'availableWithBankSWIFTBIC',
      availableWithBankMetadata?.aliases?.SWIFT_BIC ?? null
    );
    this.onValueChange(
      'availableWithBankLegalName',
      availableWithBankMetadata?.legalName ?? null
    );

    if (!!availableWithBank && availableWithBank === issuingBank) {
      this.onValueChange('confirmation', 'WITHOUT');

      this.onPartiesChange('parties.confirmingBank', null);
      this.onValueChange('parties.confirmingBank', null);
      this.onValueChange('partyAddresses.confirmingBank', null);
      this.onValueChange('confirmingBankSWIFTBIC', null);
      this.onValueChange('confirmingBankLegalName', null);
    }
  };

  toggleIsFlexibleWorkflow = e =>
    this.props.onFlexibleWorkflowChange(e.target.checked);

  getDocumentDescription = index => {
    return get(
      this.state,
      'formInput.documentsRequired[' + index + '].description',
      ''
    );
  };

  saveDraft = async () => {
    const uuid = toUUID(userService.identity);
    const payload = LcPipe.fromForm(this.state.formInput);
    const { t } = this.props;

    try {
      await httpService.autosave(uuid, payload);
      toastService.success(t('common.text.draftSaved'), [
        { text: t('common.button.ok'), callback: toastService.hide }
      ]);
    } catch (e) {
      toastService.danger(t('common.text.failToSaveDraft'), [
        { text: t('common.button.ok'), callback: toastService.hide }
      ]);
    }
  };

  deleteDraft = async () => {
    const uuid = toUUID(userService.identity);
    await httpService.autosave(uuid, { DELETE: true });
    const { t } = this.props;

    toastService.success(t('common.text.draftDeleted'), [
      { text: t('common.button.ok'), callback: toastService.hide }
    ]);
  };

  loadDraftAndOrTemplate = async () => {
    if (this.props.location.search) {
      await this.loadTemplate();
      return;
    }

    featureToggle.DC_DRAFT && this.loadDraft();
  };

  loadTemplate = async () => {
    if (this.props.location.search) {
      const searchParams = new URLSearchParams(this.props.location.search);
      const dc = searchParams.get('dc');
      const template = searchParams.get('template');
      if (dc || template) {
        let response = null;
        let formInputData = null;
        if (dc) {
          response = await httpService.getLatestLocAppState(dc);
          const {
            issuedLCRef,
            advisedLCRef,
            confirmedLCRef,
            availableWithLCRef,
            applicationDate,
            attachments,
            issuerClause,
            instructionsToPayingBank,
            ...restData
          } = response._data.props;

          // restData is in LcProps shape, need LcPipe.toForm
          formInputData = LcPipe.toForm({
            ...restData,
            applicationDate: this.state.formInput.applicationDate,
            attachments: []
          });

          if (response._data.waiver) {
            this.props.onFlexibleWorkflowChange(true);
          }
        } else if (template) {
          try {
            response = await httpService.getTemplateById(template);
            const {
              issuedLCRef,
              advisedLCRef,
              confirmedLCRef,
              availableWithLCRef,
              applicationDate,
              attachments,
              isFlexibleWorkflow,
              ...restData
            } = response.data;

            /** @todo
             * backwards compatibility for older versions of template
             * needs a better way to validate inconsistencies in membership state when template was created vs current membership state
             * quick fix for now is to let backend throw the exception if any
             */
            if (
              restData.membershipMetadataSnapshotMap ||
              restData.membershipSnapshotTimestamp
            ) {
              delete restData.membershipMetadataSnapshotMap;
              delete restData.membershipSnapshotTimestamp;
            }

            // restData is in LcForm shape, no need to convert except applicationDate
            formInputData = {
              ...restData,
              applicationDate: this.state.formInput.applicationDate,
              attachments: []
            };
            if (isFlexibleWorkflow) {
              this.props.onFlexibleWorkflowChange(true);
            }
          } catch (err) {
            if ([404, 500].includes(err.error)) {
              modalService.launchModal(({ closeModal }) => {
                return (
                  <TemplateNotFoundModal
                    closeModal={closeModal}
                    onConfirmationButtonClick={() => {
                      this.props.history.push('/ui/requests/templates');
                    }}
                  />
                );
              });
              return;
            }
          }
        }

        if (formInputData) {
          this.props.onFormInputChange(formInputData);
          this.setState({ formInput: formInputData });
        }

        return;
      }
    }
  };

  openSaveTemplateModal = () => {
    const { formInput } = this.state;
    modalService.launchModal(({ closeModal }) => {
      return (
        <SaveTemplateModal
          closeModal={closeModal}
          templateAction={'create'}
          templateId={null}
          templateTitle={''}
          isPrioritized={false}
          templateData={{
            ...formInput,
            isFlexibleWorkflow: this.props.isFlexibleWorkflow
          }}
        />
      );
    });
  };

  loadDraft = async () => {
    const { t, memberMap } = this.props;
    try {
      this.props.onFormInputChange(this.state.formInput);
      const uuid = toUUID(userService.identity);
      const response = await httpService.loadAutosave(uuid).catch(err => null);
      if (response && response.DELETE !== true) {
        const applyDraft = event => {
          const formInput = LcPipe.toForm(response);
          const parties = formInput.parties;
          if (parties.applicant) {
            const applicantMetadata = memberMap?.get(
              parties.applicant
            )?.membershipMetadata;
            formInput.applicantIdentifierType =
              applicantMetadata?.otherIdentifierType;
            formInput.applicantLEI = applicantMetadata?.aliases?.LEI;
            formInput.applicantSWIFTBEI = applicantMetadata?.aliases?.SWIFT_BEI;
            formInput.applicantLegalName = applicantMetadata?.legalName;
          }
          if (parties.beneficiary) {
            const beneficiaryMetadata = memberMap?.get(
              parties.beneficiary
            )?.membershipMetadata;
            formInput.beneficiaryIdentifierType =
              beneficiaryMetadata?.otherIdentifierType;
            formInput.beneficiaryLEI = beneficiaryMetadata?.aliases?.LEI;
            formInput.beneficiarySWIFTBEI =
              beneficiaryMetadata?.aliases?.SWIFT_BEI;
            formInput.beneficiaryLegalName = beneficiaryMetadata?.legalName;
          }
          if (parties.issuer) {
            const issuingBankMetadata = memberMap?.get(
              parties.issuer
            )?.membershipMetadata;
            formInput.issuingBankSWIFTBIC =
              issuingBankMetadata?.aliases?.SWIFT_BIC;
            formInput.issuingBankLegalName = issuingBankMetadata?.legalName;
          }
          if (parties.advisingBank) {
            const advisingBankMetadata = memberMap?.get(
              parties.advisingBank
            )?.membershipMetadata;
            formInput.advisingBankSWIFTBIC =
              advisingBankMetadata?.aliases?.SWIFT_BIC;
            formInput.advisingBankLegalName = advisingBankMetadata?.legalName;
          }
          if (parties.confirmingBank) {
            const confirmingBankMetadata = memberMap?.get(
              parties.confirmingBank
            )?.membershipMetadata;
            formInput.confirmingBankSWIFTBIC =
              confirmingBankMetadata?.aliases?.SWIFT_BIC;
            formInput.confirmingBankLegalName =
              confirmingBankMetadata?.legalName;
          }
          if (parties.availableWithBank) {
            const availableWithBankMetadata = memberMap?.get(
              parties.availableWithBank
            )?.membershipMetadata;
            formInput.availableWithBankSWIFTBIC =
              availableWithBankMetadata?.aliases?.SWIFT_BIC;
            formInput.availableWithBankLegalName =
              availableWithBankMetadata?.legalName;
          }
          if (parties.drawee) {
            const draweeBankMetadata = memberMap?.get(
              parties.drawee
            )?.membershipMetadata;
            formInput.draweeSWIFTBIC = draweeBankMetadata?.aliases?.SWIFT_BIC;
            formInput.draweeLegalName = draweeBankMetadata?.legalName;
          }
          this.setState({ formInput });
          this.props.onFormInputChange(formInput);
          toastService.hide(event);
        };

        toastService.info(t('components.LcForm.text.draftFound'), [
          {
            text: t('common.button.apply'),
            callback: applyDraft
          },
          {
            text: t('common.button.cancel'),
            callback: toastService.hide
          }
        ]);
      }
    } catch (e) {
      Logger.error(e);
    }
  };

  toggleSection = event => {
    const section = event.target.getAttribute('for');
    const isSectionOpenMap = this.state.isSectionOpenMap;
    isSectionOpenMap[section] = !isSectionOpenMap[section];
    this.setState({ isSectionOpenMap });
  };

  toggleAllSections = () =>
    this.setState(state => {
      let result = {};
      const isAllOpened = state.isSectionOpenMap.all;
      for (let section in state.isSectionOpenMap) {
        result[section] = !isAllOpened;
      }

      return {
        isSectionOpenMap: result
      };
    });

  isFieldModified = path => {
    let isModified = false;
    let originalValue, currentValue;

    if (isTypeCreditsArrayField(path)) {
      const names = path.split('.'); // e.g. ["typeCredits", "ACCEPTANCE", "availableCreditsProps", "drawee"];
      const typeCredit = names[1];
      const field = names[3];

      originalValue = this.state.originalFormInput.typeCredits?.find(
        item => item.typeCredit === typeCredit
      )?.availableCreditsProps[field];
      currentValue = this.state.formInput.typeCredits?.find(
        item => item.typeCredit === typeCredit
      )?.availableCreditsProps[field];
    } else {
      originalValue = get(this.state.originalFormInput, path);
      currentValue = get(this.state.formInput, path);
    }

    if (path === 'deferredPaymentDetails') {
      if (
        get(this.state.originalFormInput, 'typeCredit') !== undefined &&
        isEqual(originalValue, currentValue) === false
      ) {
        isModified = true;
      }
    } else if (path === 'amount') {
      if (!isEmpty(originalValue) && !isEmpty(currentValue)) {
        let originalAmounts = originalValue.split(' ');
        let currentAmounts = currentValue.split(' ');
        return {
          currency: originalAmounts[1] !== currentAmounts[1],
          amount: originalAmounts[0] !== currentAmounts[0]
        };
      } else if (!(isEmpty(originalValue) && isEmpty(currentValue))) {
        return true;
      }
    } else if (path === 'expiryDate' || path === 'lastShipmentDate') {
      const originalValueInDateString = isDate(originalValue)
        ? dateTimeToDateString(originalValue)
        : originalValue;
      const currentValueInDateString = isDate(currentValue)
        ? dateTimeToDateString(currentValue)
        : currentValue;
      return !isEqual(originalValueInDateString, currentValueInDateString);
    } else if (originalValue !== undefined) {
      if (isObject(originalValue) || isObject(currentValue)) {
        isModified = !isEqual(originalValue, currentValue);
      } else if (originalValue && currentValue) {
        isModified = !isEqual(
          originalValue.toString(),
          currentValue.toString()
        );
      } else {
        isModified = !isEqual(originalValue, currentValue);
      }
    }

    return isModified;
  };

  isFieldAmended = path => {
    if (!this.state.highlightChanges) {
      return false;
    }
    return this.isFieldModified(path);
  };

  hasChange = key => {
    return (
      (!!this.state.canEdit && this.isFieldModified(key)) ||
      this.isFieldAmended(key)
    );
  };

  hasFieldError = fieldName =>
    this.props.validationErrorType === 'danger' &&
    (this.props.validationErrors || new Map()).has(fieldName);

  renderFieldHintIcon = fieldName => toggleFieldHint => {
    if ((this.props.validationErrors || new Map()).has(fieldName)) {
      return <FieldHintIcon type={this.props.validationErrorType} />;
    } else if (this.canShowAmendment()) {
      let hasChanged;
      if (
        fieldName.indexOf('documentsRequired') > -1 ||
        fieldName.indexOf('otherDocumentsRequired') > -1
      ) {
        hasChanged =
          [
            'documentType',
            'transportDocumentType',
            'subtype',
            'description'
          ].filter(it => !!this.state.amendments[`${fieldName}.${it}`]).length >
          0;
      } else if (isTypeCreditsArrayField(fieldName)) {
        hasChanged = Object.keys(this.state.amendments).some(key =>
          key.includes(fieldName)
        );
      } else {
        hasChanged = !!this.state.amendments[fieldName];
      }

      if (hasChanged) {
        return <FieldHintIcon type="warn" toggleFieldHint={toggleFieldHint} />;
      }
    }
  };

  getSubtypeLabel = type => {
    return transportTypeToI18nKeyMap[type]
      ? this.props.t(transportTypeToI18nKeyMap[type])
      : type;
  };

  renderFieldHintContent = fieldName => toggleFieldHint => {
    let diffObjList;

    if (
      fieldName.indexOf('documentsRequired') > -1 ||
      fieldName.indexOf('otherDocumentsRequired') > -1
    ) {
      diffObjList = ['documentType', 'subtype', 'description']
        .filter(it => !!this.state.amendments[`${fieldName}.${it}`])
        .map(it => {
          const amendment = this.state.amendments[`${fieldName}.${it}`];
          amendment.changeFrom =
            amendment.changeFrom && this.getSubtypeLabel(amendment.changeFrom);
          amendment.changeTo =
            amendment.changeTo && this.getSubtypeLabel(amendment.changeTo);
          amendment.add = amendment.add && this.getSubtypeLabel(amendment.add);
          amendment.remove =
            amendment.remove && this.getSubtypeLabel(amendment.remove);
          return {
            ...amendment,
            subFieldName: it
          };
        });
    } else if (isTypeCreditsArrayField(fieldName)) {
      diffObjList = Object.keys(this.state.amendments)
        .filter(key => key.includes(fieldName))
        .map(key => ({
          ...this.state.amendments[key],
          subFieldName: key
        }));
      // eslint-disable-next-line no-param-reassign
      fieldName = '';
    } else if (this.state.amendments[fieldName]) {
      diffObjList = [this.state.amendments[fieldName]];
    }

    if (this.canShowAmendment() && diffObjList) {
      return (
        this.props.renderFieldHintContent &&
        this.props.renderFieldHintContent(
          fieldName,
          toggleFieldHint,
          diffObjList
        )
      );
    }
  };

  canShowAmendment() {
    const form = get(this.state, 'form', '').split(':')[0];

    return (
      Object.values(AMENDMENT_STATUS)
        .map(status => status.formName)
        .includes(form) ||
      ['applicantEdit', 'beneficiaryEdit'].includes(form) ||
      (this.props.draftActionFlow &&
        this.props.draftActionFlow.indexOf('LOCAmendmentFlow') > -1) ||
      this.state.highlightChanges
    );
  }

  renderAmendment() {
    clearTimeout(this.renderAmendmentDOMTimeout);

    if (this.state.amendmentDOMWillUpdate === false) {
      return void 0;
    }

    this.renderAmendmentDOMTimeout = setTimeout(() => {
      const amendments = diffLC(
        this.state.originalFormInput,
        this.state.formInput
      );
      this.setState({
        amendments,
        amendmentDOMWillUpdate: false
      });
    }, 100);
  }

  addSuffix(valueKey, suffixKey) {
    const { t } = this.props;
    return t('common.label.suffix', {
      value: t(valueKey),
      suffix: t(suffixKey)
    });
  }

  getBankAsOption(x500) {
    return {
      label: this.props.memberMap?.get(x500)?.membershipMetadata.displayName,
      value: x500
    };
  }

  getIssuingBankOptions() {
    let isClientAuthorized = false;
    const { formInput } = this.state;
    const issuerBankOptions = this.state.issuerBankOptions ?? [];
    const allBankOptions = this.state.allBankOptions ?? [];
    const issuingBank = formInput.parties?.issuer;
    const availableWithBank = formInput.parties?.availableWithBank;
    const confirmingBank =
      formInput.confirmation === 'WITHOUT'
        ? null
        : formInput.parties?.confirmingBank;
    const isImportExportSplitAllowed = this.getImportExportSplitAllowed();

    // filter current selected confirming bank and nominated bank from issuing bank options
    const selectableIssuerBanks = issuerBankOptions.filter(bank => {
      if (bank.value === issuingBank) {
        isClientAuthorized = true;
      }
      return (
        bank.value !== confirmingBank &&
        (isImportExportSplitAllowed ||
          (!isImportExportSplitAllowed && bank.value !== availableWithBank))
      );
    });
    if (!isClientAuthorized) {
      // when client is not authorized by issuing bank
      // manually add issuing bank option so that it can be displayed normally
      const issuingBankOption = allBankOptions.find(
        bank => bank.value === formInput.parties?.issuer
      );
      if (issuingBankOption) {
        return selectableIssuerBanks.concat(issuingBankOption);
      }
    }
    const compatibleOptions = this.filterBanksForMultiIdentityCompatibility(
      selectableIssuerBanks
    );
    compatibleOptions.length === 0 &&
      this.state.formInput?.parties?.issuer &&
      compatibleOptions.push(
        this.getBankAsOption(this.state.formInput.parties.issuer)
      );
    return compatibleOptions;
  }

  getConfirmingBankOptions() {
    const options =
      get(this.state, 'formInput.parties.beneficiary') &&
      get(this.state, 'confirmingBankOptions', [])
        .filter(
          bank => bank.value !== get(this.state, 'formInput.parties.issuer')
        )
        .filter(option =>
          isPartyCompatibleWithContractVersion(
            option.value,
            this.props.contractVersion,
            this.props.cordaVersionMap
          )
        );
    const compatibleOptions =
      this.filterBanksForMultiIdentityCompatibility(options);
    compatibleOptions.length === 0 &&
      this.state.formInput?.parties?.confirmingBank &&
      compatibleOptions.push(
        this.getBankAsOption(this.state.formInput.parties.confirmingBank)
      );
    return compatibleOptions;
  }

  getAvailableWithBankOptions() {
    const canChangeOptions = !!this.state.canCreate || !!this.state.canEdit;
    const allOptions = this.filterBanksForMultiIdentityCompatibility(
      get(this.state, 'availableWithBankOptions', []).filter(option =>
        isPartyCompatibleWithContractVersion(
          option.value,
          this.props.contractVersion,
          this.props.cordaVersionMap
        )
      )
    );

    // Show only availableWith bank if form is read only (VTX-6050).
    if (!canChangeOptions) {
      const availableWithBank =
        this.state.formInput?.parties?.availableWithBank;
      return allOptions.filter(option => option.value === availableWithBank);
    }
    const issuingBank = this.state.formInput?.parties?.issuer;
    const advisingBank = this.state.formInput?.parties?.advisingBank;
    const isImportExportSplitAllowed = this.getImportExportSplitAllowed();

    if (isImportExportSplitAllowed) {
      return issuingBank && issuingBank === advisingBank
        ? allOptions.filter(x => x.value === issuingBank)
        : allOptions;
    }

    const compatibleOptions = allOptions.filter(x => x.value !== issuingBank);
    compatibleOptions.length === 0 &&
      this.state.formInput?.parties?.availableWithBank &&
      compatibleOptions.push(
        this.getBankAsOption(this.state.formInput.parties.availableWithBank)
      );
    return compatibleOptions;
  }

  getIsAvailableWithBankEditable() {
    const corpEditMode = ['applicantEdit', 'beneficiaryEdit'].includes(
      this.state.form
    );
    const beneEndorseEditMode =
      this.state.form === 'beneficiaryDraftEdit' &&
      get(this.props.originalData, 'beneficiaryResponse') === 'EDIT' &&
      this.props.isFlexibleWorkflow;
    const issuingBankEditMode =
      ['issuingBankIssue', 'issuingBankDraftEdit'].includes(this.state.form) &&
      this.props.isFlexibleWorkflow;
    const isAmendmentForm = [
      AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
      AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName,
      AMENDMENT_STATUS.EDIT_APPLICANT.formName,
      AMENDMENT_STATUS.EDIT_BENEFICIARY.formName
    ].includes(this.state.form);
    const isNominatedBankChosen =
      get(this.props.originalData, 'advised.nominatedBank', true) &&
      get(this.props.originalData, 'props.parties.availableWithBank', null) !==
        null;
    const advisingAndIssuerIsSame =
      this.state.originalFormInput?.parties?.issuer &&
      this.state.originalFormInput?.parties?.issuer ===
        this.state.originalFormInput?.parties?.advisingBank;
    return (
      corpEditMode ||
      beneEndorseEditMode ||
      issuingBankEditMode ||
      (isAmendmentForm && !isNominatedBankChosen && !advisingAndIssuerIsSame)
    );
  }

  getAdvisingBankOptions() {
    const options = (this.state.advisingBankOptions ?? []).filter(option =>
      isPartyCompatibleWithContractVersion(
        option.value,
        this.props.contractVersion,
        this.props.cordaVersionMap
      )
    );
    const compatibleOptions =
      this.filterBanksForMultiIdentityCompatibility(options);
    compatibleOptions.length === 0 &&
      this.state.formInput?.parties?.advisingBank &&
      compatibleOptions.push(
        this.getBankAsOption(this.state.formInput.parties.advisingBank)
      );
    return compatibleOptions;
  }

  getAllParties = () => {
    const typeCredits = this.state.formInput.typeCredits || [];
    const drawees = typeCredits
      .map(item => item.availableCreditsProps?.drawee)
      .filter(value => !!value);
    return [...Object.values(this.state.formInput.parties), ...drawees];
  };

  render() {
    let userRole = userService.currentRole;
    let canCreate = !!this.state.canCreate;
    let canEdit = !!this.state.canEdit;
    let selectCanCreate = canCreate
      ? 'lc-form-input'
      : 'lc-form-input lc-form-select-disabled';
    const { t } = this.props;
    const formWithoutSubStatus = get(this.state, 'form', '').split(':')[0];

    const canEditAdvisingBank =
      ['applicantEdit', 'beneficiaryEdit'].includes(this.state.form) ||
      (this.state.form === 'beneficiaryDraftEdit' &&
        get(this.props.originalData, 'beneficiaryResponse') === 'EDIT' &&
        this.props.isFlexibleWorkflow) ||
      (['issuingBankIssue', 'issuingBankDraftEdit'].includes(this.state.form) &&
        this.props.isFlexibleWorkflow) ||
      ([
        AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
        AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName,
        AMENDMENT_STATUS.EDIT_APPLICANT.formName,
        AMENDMENT_STATUS.EDIT_BENEFICIARY.formName
      ].includes(this.state.form) &&
        !get(this.props.originalData, 'advised.advisingBank', true));
    const canEditConfirmingBank =
      ['applicantEdit', 'beneficiaryEdit'].includes(this.state.form) ||
      (this.state.form === 'beneficiaryDraftEdit' &&
        get(this.props.originalData, 'beneficiaryResponse') === 'EDIT' &&
        this.props.isFlexibleWorkflow) ||
      (['issuingBankIssue', 'issuingBankDraftEdit'].includes(this.state.form) &&
        this.props.isFlexibleWorkflow) ||
      ([
        AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
        AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName,
        AMENDMENT_STATUS.EDIT_APPLICANT.formName,
        AMENDMENT_STATUS.EDIT_BENEFICIARY.formName
      ].includes(this.state.form) &&
        !(
          get(this.props.originalData, 'advised.confirmingBank', true) &&
          this.props.originalData.confirmation
        ));
    const availableWithBank = get(
      this.state,
      'formInput.parties.availableWithBank'
    );

    const is3CM =
      isNil(get(this.state, 'formInput.parties.issuer')) === false &&
      ['availableWithBank', 'advisingBank']
        .map(key => get(this.state, `formInput.parties.${key}`))
        .includes(get(this.state, 'formInput.parties.issuer'));
    const selectedShipmentType = get(this.state, 'formInput.shipment');
    const isShipmentPeriodFilled =
      isNil(this.state.formInput.shipmentPeriod) === false ||
      this.state.formInput.shipment === 'SHIPMENT_PERIOD';
    const isShipmentDateSelected =
      isNil(this.state.formInput.lastShipmentDate) === false ||
      this.state.formInput.shipment === 'LATEST_DATE_OF_SHIPMENT';

    const isIssuedDCRefDisabled =
      !(
        userRole === USER_ROLE.issuingBank &&
        ['issuingBankDraftEdit', 'issuingBankEdit'].includes(this.props.form)
      ) || this.props.draftActionFlow === DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL;
    let isAdvisedDCRefDisabled = !(
      userRole === USER_ROLE.advisingBank &&
      [
        'advisingBankDraftEdit',
        'advisingBankEdit',
        'advisingBankConfirmAndAdvise'
      ].includes(this.props.form)
    );
    if (
      this.props.form ===
      AMENDMENT_STATUS.ENDORSEMENT_ADVISING_BANK_INPUT.formName
    ) {
      isAdvisedDCRefDisabled = false;
    }

    let isConfirmedDCRefDisabled = !(
      userRole === USER_ROLE.confirmingBank &&
      ([
        'confirmingBankEditWithConfirmation',
        'confirmingBankEditWithoutConfirmation'
      ].includes(this.props.form) ||
        (this.props.form === 'confirmingBankDraftEdit' &&
          !this.props.originalData.confirmationRequested))
    );
    if (
      [
        AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITH_CONFIRMATION_INPUT
          .formName,
        AMENDMENT_STATUS.ENDORSEMENT_CONFIRMING_BANK_WITHOUT_CONFIRMATION_INPUT
          .formName
      ].includes(this.props.form)
    ) {
      isConfirmedDCRefDisabled = false;
    }

    let isAvailabledDCRefDisabled = !(
      userRole === 'availableWithBank' &&
      ['availableWithBankDraftEdit', 'availableWithBankEdit'].includes(
        this.props.form
      )
    );
    if (
      this.props.form ===
      AMENDMENT_STATUS.ENDORSEMENT_AVAILABLE_WITH_BANK_INPUT.formName
    ) {
      isAvailabledDCRefDisabled = false;
    }

    const isShowAmendment = this.canShowAmendment();

    formHeaderService.setTitle(this.getTitle(), false);
    formHeaderService.toggleDraft(
      featureToggle.DC_DRAFT && this.state.canCreate,
      {
        onDraftSave: this.saveDraft.bind(this),
        onDraftDelete: this.deleteDraft.bind(this)
      }
    );
    formHeaderService.toggleTemplate(this.state.canCreate, {
      saveTemplate: this.openSaveTemplateModal
    });
    formHeaderService.dispatch('SECTION_TOGGLE', this.toggleAllSections);

    const applicantLEI = get(this.state, 'formInput.applicantLEI', '');
    const applicantSWIFTBEI = get(
      this.state,
      'formInput.applicantSWIFTBEI',
      ''
    );
    const beneficiaryLEI = get(this.state, 'formInput.beneficiaryLEI', '');
    const beneficiarySWIFTBEI = get(
      this.state,
      'formInput.beneficiarySWIFTBEI',
      ''
    );
    const issuingBankSWIFTBIC = get(
      this.state,
      'formInput.issuingBankSWIFTBIC',
      ''
    );
    const advisingBankSWIFTBIC = get(
      this.state,
      'formInput.advisingBankSWIFTBIC',
      ''
    );
    const confirmingBankSWIFTBIC = get(
      this.state,
      'formInput.confirmingBankSWIFTBIC',
      ''
    );
    const availableWithBankSWIFTBIC = get(
      this.state,
      'formInput.availableWithBankSWIFTBIC',
      ''
    );

    return (
      <>
        <form type="form" id="lcform">
          <Accordion
            header={'common.LcForm.label.corporates'}
            isExpanded={this.state.isSectionOpenMap.corporates}
          >
            <div className="lc-form-section-body has-padding-horizontal">
              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'parties.applicant',
                    col: 6,
                    label: 'common.label.applicant',
                    value: nameParser.beautify(
                      get(this.state, 'formInput.parties.applicant')
                    ),
                    disabled: true
                  }}
                </TextField>
                {this.state.formInput?.applicantIdentifierType === 'LEI' &&
                  applicantLEI && (
                    <TextField>
                      {{
                        key: 'applicantLEI',
                        col: 6,
                        label: 'common.LcForm.label.applicantLEI',
                        value: applicantLEI,
                        disabled: true,
                        renderFieldHintIcon:
                          this.renderFieldHintIcon('applicantLEI'),
                        renderFieldHintContent:
                          this.renderFieldHintContent('applicantLEI'),
                        hasChange: this.hasChange('applicantLEI')
                      }}
                    </TextField>
                  )}
                {this.state.formInput?.applicantIdentifierType ===
                  'SWIFT_BEI' &&
                  applicantSWIFTBEI && (
                    <TextField>
                      {{
                        key: 'applicantSWIFTBEI',
                        col: 6,
                        label: 'common.LcForm.label.applicantSWIFTBEI',
                        value: applicantSWIFTBEI,
                        disabled: true,
                        renderFieldHintIcon:
                          this.renderFieldHintIcon('applicantSWIFTBEI'),
                        renderFieldHintContent:
                          this.renderFieldHintContent('applicantSWIFTBEI'),
                        hasChange: this.hasChange('applicantSWIFTBEI')
                      }}
                    </TextField>
                  )}
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'applicantLegalName',
                    col: 6,
                    label: 'common.LcForm.label.applicantLegalName',
                    value: get(this.state, 'formInput.applicantLegalName', ''),
                    disabled: true,
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('applicantLegalName'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('applicantLegalName'),
                    hasChange: this.hasChange('applicantLegalName')
                  }}
                </TextField>
                <TextField>
                  {{
                    key: 'partyAddresses.applicant',
                    col: 6,
                    element: 'textarea',
                    label: 'common.label.applicantAddress',
                    maxLength: 1120,
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'partyAddresses.applicant'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'partyAddresses.applicant'
                    ),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('partyAddresses.applicant'),
                    hasError: this.hasFieldError('partyAddresses.applicant'),
                    value: get(
                      this.state,
                      'formInput.partyAddresses.applicant',
                      ''
                    ),
                    onChange: e =>
                      this.onValueChange(
                        'partyAddresses.applicant',
                        e.target.value
                      )
                  }}
                </TextField>
              </div>

              <StyledSectionSeparator />

              <div className="lc-form-row">
                <div
                  className="vt-col is-6"
                  data-label="parties.beneficiary"
                  data-testid="parties.beneficiary"
                >
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div
                          className="lc-form-label"
                          data-label="parties.beneficiary"
                        >
                          {t('common.label.beneficiary')}
                          {this.renderFieldHintIcon('parties.beneficiary')(
                            toggleHint
                          )}
                        </div>
                        {/*only applicant should be able to change beneficiary*/}
                        {canCreate && userRole === 'applicant' ? (
                          <Select
                            className={`${selectCanCreate} ${
                              this.hasFieldError('parties.beneficiary') &&
                              'is-error'
                            }`}
                            disabled={!canCreate}
                            placeholder={t(defaultPlaceHolder)}
                            options={(
                              this.state.beneficiaryOptions || []
                            ).filter(
                              option =>
                                this.state.formInput.parties.beneficiary ||
                                !nameParser.isEqual(
                                  option.value,
                                  userService.identity
                                )
                            )}
                            value={get(
                              this.state,
                              'formInput.parties.beneficiary',
                              null
                            )}
                            isClearable={false}
                            backspaceRemovesValue={false}
                            onChange={this.handleBeneficiaryChange}
                          />
                        ) : (
                          <input
                            className="lc-form-input"
                            disabled={true}
                            value={nameParser.beautify(
                              get(
                                this.state,
                                'formInput.parties.beneficiary',
                                ''
                              )
                            )}
                          ></input>
                        )}
                        {isHintOpen &&
                          this.renderFieldHintContent('parties.beneficiary')(
                            toggleHint
                          )}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>
                {this.state.formInput?.beneficiaryIdentifierType === 'LEI' &&
                  beneficiaryLEI && (
                    <TextField>
                      {{
                        key: 'beneficiaryLEI',
                        col: 6,
                        label: 'common.LcForm.label.beneficiaryLEI',
                        value: beneficiaryLEI,
                        disabled: true,
                        renderFieldHintIcon:
                          this.renderFieldHintIcon('beneficiaryLEI'),
                        renderFieldHintContent:
                          this.renderFieldHintContent('beneficiaryLEI'),
                        hasChange: this.hasChange('beneficiaryLEI')
                      }}
                    </TextField>
                  )}
                {this.state.formInput?.beneficiaryIdentifierType ===
                  'SWIFT_BEI' &&
                  beneficiarySWIFTBEI && (
                    <TextField>
                      {{
                        key: 'beneficiarySWIFTBEI',
                        col: 6,
                        label: 'common.LcForm.label.beneficiarySWIFTBEI',
                        value: beneficiarySWIFTBEI,
                        disabled: true,
                        renderFieldHintIcon: this.renderFieldHintIcon(
                          'beneficiarySWIFTBEI'
                        ),
                        renderFieldHintContent: this.renderFieldHintContent(
                          'beneficiarySWIFTBEI'
                        ),
                        hasChange: this.hasChange('beneficiarySWIFTBEI')
                      }}
                    </TextField>
                  )}
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'beneficiaryLegalName',
                    col: 6,
                    label: 'common.LcForm.label.beneficiaryLegalName',
                    value: get(
                      this.state,
                      'formInput.beneficiaryLegalName',
                      ''
                    ),
                    disabled: true,
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'beneficiaryLegalName'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'beneficiaryLegalName'
                    ),
                    hasChange: this.hasChange('beneficiaryLegalName')
                  }}
                </TextField>
                <TextField>
                  {{
                    col: 6,
                    key: 'partyAddresses.beneficiary',
                    label: 'common.label.beneficiaryAddress',
                    element: 'textarea',
                    maxLength: 1120,
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'partyAddresses.beneficiary'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'partyAddresses.beneficiary'
                    ),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('partyAddresses.beneficiary'),
                    hasError: this.hasFieldError('partyAddresses.beneficiary'),
                    value: get(
                      this.state,
                      'formInput.partyAddresses.beneficiary'
                    ),
                    onChange: this.onInputChange.bind(
                      this,
                      'partyAddresses.beneficiary'
                    )
                  }}
                </TextField>
              </div>
            </div>
          </Accordion>

          <Accordion
            header={'common.LcForm.label.banks'}
            isExpanded={this.state.isSectionOpenMap.banks}
          >
            <div className="lc-form-section-body has-padding-horizontal">
              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 6,
                    key: 'parties.issuer',
                    label: 'common.label.issuingBank',
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('parties.issuer'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('parties.issuer'),
                    disabled: !canCreate,
                    hasChange: this.hasChange('parties.issuer'),
                    hasError: this.hasFieldError('parties.issuer'),
                    options:
                      get(this.state, 'formInput.parties.beneficiary') &&
                      this.getIssuingBankOptions(),
                    value: get(this.state, 'formInput.parties.issuer'),
                    onChange: this.handleIssuingBankChange
                  }}
                </SelectField>
                {issuingBankSWIFTBIC && (
                  <TextField>
                    {{
                      key: 'issuingBankSWIFTBIC',
                      col: 6,
                      label: 'common.LcForm.label.issuingBankSWIFTBIC',
                      value: issuingBankSWIFTBIC,
                      disabled: true,
                      renderFieldHintIcon: this.renderFieldHintIcon(
                        'issuingBankSWIFTBIC'
                      ),
                      renderFieldHintContent: this.renderFieldHintContent(
                        'issuingBankSWIFTBIC'
                      ),
                      hasChange: this.hasChange('issuingBankSWIFTBIC')
                    }}
                  </TextField>
                )}
              </div>
              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'issuingBankLegalName',
                    col: 6,
                    label: 'common.LcForm.label.issuingBankLegalName',
                    value: get(
                      this.state,
                      'formInput.issuingBankLegalName',
                      ''
                    ),
                    disabled: true,
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'issuingBankLegalName'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'issuingBankLegalName'
                    ),
                    hasChange: this.hasChange('issuingBankLegalName')
                  }}
                </TextField>
                <TextField>
                  {{
                    col: 6,
                    key: 'partyAddresses.issuer',
                    element: 'textarea',
                    maxLength: 1120,
                    label: 'common.label.issuingBankAddress',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'partyAddresses.issuer'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'partyAddresses.issuer'
                    ),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('partyAddresses.issuer'),
                    hasError: this.hasFieldError('partyAddresses.issuer'),
                    value: get(this.state, 'formInput.partyAddresses.issuer'),
                    onChange: event => {
                      this.onValueChange(
                        'partyAddresses.issuer',
                        event.target.value
                      );
                    }
                  }}
                </TextField>
              </div>
              {userRole === USER_ROLE.applicant &&
                !AMENDMENT_FORM_NAME_LIST.includes(formWithoutSubStatus) && (
                  <div className="lc-form-row">
                    <div className="vt-col col-6">
                      <label className="message-option">
                        <input
                          className="lc-form-checkbox"
                          type="checkbox"
                          checked={this.props.isFlexibleWorkflow}
                          onChange={this.toggleIsFlexibleWorkflow}
                          disabled={
                            !(
                              (canCreate || canEdit) &&
                              userRole === USER_ROLE.applicant
                            )
                          }
                        />
                        <span>
                          {t(
                            'components.LcForm.text.allowIssuingBankMakeChange'
                          )}
                        </span>
                      </label>
                    </div>
                  </div>
                )}

              {isIssuedDCRefDisabled && (
                <div className="lc-form-row">
                  <TextField>
                    {{
                      col: 6,
                      condition: !!get(this.state, 'formInput.issuedLCRef'),
                      key: 'issuedLCRef',
                      maxLength: 16,
                      className: 'lc-form-input bold',
                      label: 'common.label.issuedDcReference',
                      renderFieldHintIcon:
                        this.renderFieldHintIcon('issuedLCRef'),
                      renderFieldHintContent:
                        this.renderFieldHintContent('issuedLCRef'),
                      disabled: true,
                      value: get(this.state, 'formInput.issuedLCRef')
                    }}
                  </TextField>
                </div>
              )}

              <SectionSeparator />

              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 6,
                    key: 'parties.advisingBank',
                    label: 'common.label.advisingBank',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'parties.advisingBank'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'parties.advisingBank'
                    ),
                    disabled: !(canCreate || canEditAdvisingBank),
                    hasChange: this.hasChange('parties.advisingBank'),
                    hasError: this.hasFieldError('parties.advisingBank'),
                    options:
                      get(this.state, 'formInput.parties.beneficiary') &&
                      this.getAdvisingBankOptions(),
                    value: get(this.state, 'formInput.parties.advisingBank'),
                    onChange: this.handleAdvisingBankChange
                  }}
                </SelectField>
                {advisingBankSWIFTBIC && (
                  <TextField>
                    {{
                      key: 'advisingBankSWIFTBIC',
                      col: 6,
                      label: 'common.LcForm.label.advisingBankSWIFTBIC',
                      value: advisingBankSWIFTBIC,
                      disabled: true,
                      renderFieldHintIcon: this.renderFieldHintIcon(
                        'advisingBankSWIFTBIC'
                      ),
                      renderFieldHintContent: this.renderFieldHintContent(
                        'advisingBankSWIFTBIC'
                      ),
                      hasChange: this.hasChange('advisingBankSWIFTBIC')
                    }}
                  </TextField>
                )}
              </div>
              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'advisingBankLegalName',
                    col: 6,
                    label: 'common.LcForm.label.advisingBankLegalName',
                    value: get(
                      this.state,
                      'formInput.advisingBankLegalName',
                      ''
                    ),
                    disabled: true,
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'advisingBankLegalName'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'advisingBankLegalName'
                    ),
                    hasChange: this.hasChange('advisingBankLegalName')
                  }}
                </TextField>
                <TextField>
                  {{
                    col: 6,
                    key: 'partyAddresses.advisingBank',
                    element: 'textarea',
                    maxLength: 1120,
                    label: 'common.label.advisingBankAddress',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'partyAddresses.advisingBank'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'partyAddresses.advisingBank'
                    ),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('partyAddresses.advisingBank'),
                    hasError: this.hasFieldError('partyAddresses.advisingBank'),
                    value: get(
                      this.state,
                      'formInput.partyAddresses.advisingBank'
                    ),
                    onChange: this.onInputChange.bind(
                      this,
                      'partyAddresses.advisingBank'
                    )
                  }}
                </TextField>
              </div>

              {isAdvisedDCRefDisabled && (
                <div className="lc-form-row">
                  <TextField>
                    {{
                      col: 6,
                      condition: !!get(this.state, 'formInput.advisedLCRef'),
                      key: 'advisedLCRef',
                      maxLength: 16,
                      label: 'common.label.advisedDcReference',
                      renderFieldHintIcon:
                        this.renderFieldHintIcon('advisedLCRef'),
                      renderFieldHintContent:
                        this.renderFieldHintContent('advisedLCRef'),
                      disabled: true,
                      hasChange: this.hasChange('advisedLCRef'),
                      value: get(this.state, 'formInput.advisedLCRef')
                    }}
                  </TextField>
                </div>
              )}

              <SectionSeparator />

              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 6,
                    key: 'parties.availableWithBank',
                    label: 'common.label.creditAvailableWith',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'parties.availableWithBank'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'parties.availableWithBank'
                    ),
                    disabled: !(
                      canCreate || this.getIsAvailableWithBankEditable()
                    ),
                    hasChange: this.hasChange('parties.availableWithBank'),
                    hasError: this.hasFieldError('parties.availableWithBank'),
                    options:
                      get(this.state, 'formInput.parties.beneficiary') &&
                      this.getAvailableWithBankOptions().concat(AnyBankOption),
                    value:
                      availableWithBank === AnyBankOption.value
                        ? AnyBankOption
                        : availableWithBank === undefined
                        ? null
                        : availableWithBank,
                    onChange: this.handleAvailableWithBankChange
                  }}
                </SelectField>
                {availableWithBank !== AnyBankOption.value &&
                  availableWithBank !== undefined &&
                  availableWithBankSWIFTBIC && (
                    <TextField>
                      {{
                        key: 'availableWithBankSWIFTBIC',
                        col: 6,
                        label: 'common.LcForm.label.availableWithBankSWIFTBIC',
                        value: availableWithBankSWIFTBIC,
                        disabled: true,
                        renderFieldHintIcon: this.renderFieldHintIcon(
                          'availableWithBankSWIFTBIC'
                        ),
                        renderFieldHintContent: this.renderFieldHintContent(
                          'availableWithBankSWIFTBIC'
                        ),
                        hasChange: this.hasChange('availableWithBankSWIFTBIC')
                      }}
                    </TextField>
                  )}
              </div>

              <div className="lc-form-row">
                {availableWithBank !== AnyBankOption.value &&
                  availableWithBank !== undefined && (
                    <>
                      <TextField>
                        {{
                          key: 'availableWithBankLegalName',
                          col: 6,
                          label:
                            'common.LcForm.label.availableWithBankLegalName',
                          value: get(
                            this.state,
                            'formInput.availableWithBankLegalName',
                            ''
                          ),
                          disabled: true,
                          renderFieldHintIcon: this.renderFieldHintIcon(
                            'availableWithBankLegalName'
                          ),
                          renderFieldHintContent: this.renderFieldHintContent(
                            'availableWithBankLegalName'
                          ),
                          hasChange: this.hasChange(
                            'availableWithBankLegalName'
                          )
                        }}
                      </TextField>
                      <TextField>
                        {{
                          col: 6,
                          key: 'partyAddresses.availableWithBank',
                          element: 'textarea',
                          maxLength: 1120,
                          label:
                            'common.LcForm.label.partyAddresses.availableWithBank',
                          renderFieldHintIcon: this.renderFieldHintIcon(
                            'partyAddresses.availableWithBank'
                          ),
                          renderFieldHintContent: this.renderFieldHintContent(
                            'partyAddresses.availableWithBank'
                          ),
                          disabled: !(canCreate || canEdit),
                          hasChange: this.hasChange(
                            'partyAddresses.availableWithBank'
                          ),
                          hasError: this.hasFieldError(
                            'partyAddresses.availableWithBank'
                          ),
                          value: get(
                            this.state,
                            'formInput.partyAddresses.availableWithBank'
                          ),
                          onChange: this.onInputChange.bind(
                            this,
                            'partyAddresses.availableWithBank'
                          )
                        }}
                      </TextField>
                    </>
                  )}
                {availableWithBank === AnyBankOption.value && (
                  <TextField>
                    {{
                      col: 6,
                      key: 'partyAddresses.availableWithBank',
                      element: 'textarea',
                      maxLength: 1120,
                      label: 'common.LcForm.label.nominatedBankCriteria',
                      renderFieldHintIcon: this.renderFieldHintIcon(
                        'partyAddresses.availableWithBank'
                      ),
                      renderFieldHintContent: this.renderFieldHintContent(
                        'partyAddresses.availableWithBank'
                      ),
                      disabled: !(canCreate || canEdit),
                      hasChange: this.hasChange(
                        'partyAddresses.availableWithBank'
                      ),
                      hasError: this.hasFieldError(
                        'partyAddresses.availableWithBank'
                      ),
                      value: get(
                        this.state,
                        'formInput.partyAddresses.availableWithBank'
                      ),
                      defaultValue:
                        canCreate || canEdit ? 'Any bank on Contour' : '',
                      onChange: this.onInputChange.bind(
                        this,
                        'partyAddresses.availableWithBank'
                      )
                    }}
                  </TextField>
                )}
              </div>

              {isAvailabledDCRefDisabled &&
                get(this.state, 'formInput.availableWithLCRef') && (
                  <div className="lc-form-row">
                    <TextField>
                      {{
                        col: 6,
                        key: 'availableWithLCRef',
                        maxLength: 16,
                        label: 'common.label.nominatedBankDcReference',
                        renderFieldHintIcon:
                          this.renderFieldHintIcon('availableWithLCRef'),
                        renderFieldHintContent:
                          this.renderFieldHintContent('availableWithLCRef'),
                        disabled: true,
                        hasChange: this.hasChange('availableWithLCRef'),
                        value: get(this.state, 'formInput.availableWithLCRef')
                      }}
                    </TextField>
                  </div>
                )}
              <br />
              <div className="lc-form-row">
                <div className="vt-col is-12">
                  <AvailableBySection
                    content={this.state.formInput}
                    bankOptions={this.state.bankOptions}
                    disabled={!canCreate && !canEdit}
                    typeOptions={this.state.availabilityTypeOptions}
                    onChange={e => this.onTypeCreditsChange(e)}
                    hasChange={this.hasChange}
                    isFieldModified={this.isFieldModified}
                    isFieldAmended={this.isFieldAmended}
                    renderFieldHintIcon={this.renderFieldHintIcon}
                    renderFieldHintContent={this.renderFieldHintContent}
                    hasFieldError={this.hasFieldError}
                    isFormCreatable={canCreate}
                    isFormEditable={canEdit}
                    amendments={isShowAmendment ? this.state.amendments : {}}
                    contractVersion={this.getContractVersion()}
                  />
                </div>
              </div>
              <br />
              <SectionSeparator />
              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 6,
                    key: 'confirmation',
                    label: 'common.label.confirmingInstructions',
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('confirmation'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('confirmation'),
                    disabled: !(canCreate || canEditConfirmingBank) || is3CM,
                    hasChange: this.hasChange('confirmation'),
                    hasError: this.hasFieldError('confirmation'),
                    options: EnumPipe.parse(this.state.confirmationOptions),
                    value: get(this.state, 'formInput.confirmation', ''),
                    enableTranslation: true,
                    onChange: this.handleConfirmationInstructionsChange
                  }}
                </SelectField>
              </div>

              {['WITH', 'MAY_ADD'].includes(
                get(this.state, 'formInput.confirmation')
              ) && (
                <>
                  <div className="lc-form-row">
                    <SelectField>
                      {{
                        col: 6,
                        key: 'parties.confirmingBank',
                        label: 'common.label.confirmingBank',
                        renderFieldHintIcon: this.renderFieldHintIcon(
                          'parties.confirmingBank'
                        ),
                        renderFieldHintContent: this.renderFieldHintContent(
                          'parties.confirmingBank'
                        ),
                        disabled: !(canCreate || canEditConfirmingBank),
                        hasChange: this.hasChange('parties.confirmingBank'),
                        hasError: this.hasFieldError('parties.confirmingBank'),
                        value: get(
                          this.state,
                          'formInput.parties.confirmingBank',
                          ''
                        ),
                        options: this.getConfirmingBankOptions(),
                        onChange: this.handleConfirmingBankChange
                      }}
                    </SelectField>
                    {confirmingBankSWIFTBIC && (
                      <TextField>
                        {{
                          key: 'confirmingBankSWIFTBIC',
                          col: 6,
                          label: 'common.LcForm.label.confirmingBankSWIFTBIC',
                          value: confirmingBankSWIFTBIC,
                          disabled: true,
                          renderFieldHintIcon: this.renderFieldHintIcon(
                            'confirmingBankSWIFTBIC'
                          ),
                          renderFieldHintContent: this.renderFieldHintContent(
                            'confirmingBankSWIFTBIC'
                          ),
                          hasChange: this.hasChange('confirmingBankSWIFTBIC')
                        }}
                      </TextField>
                    )}
                  </div>
                  <div className="lc-form-row">
                    <TextField>
                      {{
                        key: 'confirmingBankLegalName',
                        col: 6,
                        label: 'common.LcForm.label.confirmingBankLegalName',
                        value: get(
                          this.state,
                          'formInput.confirmingBankLegalName',
                          ''
                        ),
                        disabled: true,
                        renderFieldHintIcon: this.renderFieldHintIcon(
                          'confirmingBankLegalName'
                        ),
                        renderFieldHintContent: this.renderFieldHintContent(
                          'confirmingBankLegalName'
                        ),
                        hasChange: this.hasChange('confirmingBankLegalName')
                      }}
                    </TextField>
                    <TextField>
                      {{
                        col: 6,
                        key: 'partyAddresses.confirmingBank',
                        label: 'common.label.confirmingBankAddress',
                        element: 'textarea',
                        maxLength: 1120,
                        renderFieldHintIcon: this.renderFieldHintIcon(
                          'partyAddresses.confirmingBank'
                        ),
                        renderFieldHintContent: this.renderFieldHintContent(
                          'partyAddresses.confirmingBank'
                        ),
                        disabled: !(canCreate || canEdit),
                        hasChange: this.hasChange(
                          'partyAddresses.confirmingBank'
                        ),
                        hasError: this.hasFieldError(
                          'partyAddresses.confirmingBank'
                        ),
                        value: get(
                          this.state,
                          'formInput.partyAddresses.confirmingBank',
                          ''
                        ),
                        onChange: this.onInputChange.bind(
                          this,
                          'partyAddresses.confirmingBank'
                        )
                      }}
                    </TextField>
                  </div>
                </>
              )}

              {isConfirmedDCRefDisabled && (
                <div className="lc-form-row">
                  <TextField>
                    {{
                      col: 6,
                      condition: !!get(this.state, 'formInput.confirmedLCRef'),
                      key: 'confirmedLCRef',
                      maxLength: 16,
                      label: 'common.label.confirmingBankDcReference',
                      renderFieldHintIcon:
                        this.renderFieldHintIcon('confirmedLCRef'),
                      renderFieldHintContent:
                        this.renderFieldHintContent('confirmedLCRef'),
                      disabled: true,
                      hasChange: this.hasChange('confirmedLCRef'),
                      value: get(this.state, 'formInput.confirmedLCRef')
                    }}
                  </TextField>
                </div>
              )}
            </div>
          </Accordion>

          <Accordion
            header={'common.LcForm.label.keyTerms'}
            isExpanded={this.state.isSectionOpenMap.keyTerms}
          >
            <div className="lc-form-section-body has-padding-horizontal">
              <div className="lc-form-row">
                <div className="vt-col is-4" data-label="applicationDate">
                  <div className="lc-form-label">
                    {t('components.LcForm.label.applicationDate')}
                  </div>
                  <input
                    className="lc-form-input"
                    type="text"
                    value={format(
                      dateStringToLocalDateTime(
                        this.state.formInput.applicationDate
                      ),
                      'yy/MM/dd'
                    )}
                    disabled
                  />
                </div>

                <div
                  className="vt-col is-4"
                  data-label="formOfDocumentaryCredit"
                >
                  <div className="lc-form-label">
                    {t('components.LcForm.label.documentaryCreditForm')}
                  </div>
                  <input
                    className="lc-form-input"
                    type="text"
                    value={t('components.LcForm.label.irrevocable')}
                    disabled
                  />
                </div>
              </div>
              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 6,
                    key: 'applicableRules',
                    label: 'common.LcForm.label.applicableRules',
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('applicableRules'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('applicableRules'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('applicableRules'),
                    options: EnumPipe.parse(
                      this.state.applicableRulesOptionsFiltered
                    ),
                    value: get(this.state, 'formInput.applicableRules'),
                    onChange: this.onValueChange.bind(this, 'applicableRules'),
                    enableTranslation: true
                  }}
                </SelectField>
                {get(this.state, 'isOtherApplicableAvailable') || (
                  <div className="vt-col is-6 mt-20">
                    <FieldUpdatedIcon />
                    <span>
                      {t(
                        'common.LcForm.text.availableBySectionIsInOlderVersion'
                      )}
                    </span>
                  </div>
                )}
              </div>

              {get(this.state, 'formInput.applicableRules') === 'OTHER' && (
                <div className="lc-form-row">
                  <TextField>
                    {{
                      col: 8,
                      key: 'otherApplicableRules',
                      maxLength: 100,
                      label: 'common.LcForm.label.otherApplicableRules',
                      renderFieldHintIcon: this.renderFieldHintIcon(
                        'otherApplicableRules'
                      ),
                      renderFieldHintContent: this.renderFieldHintContent(
                        'otherApplicableRules'
                      ),
                      disabled: !(canCreate || canEdit),
                      hasError: this.hasFieldError('otherApplicableRules'),
                      hasChange: this.hasChange('otherApplicableRules'),
                      onChange: this.onInputChange.bind(
                        this,
                        'otherApplicableRules'
                      ),
                      value: get(this.state, 'formInput.otherApplicableRules')
                    }}
                  </TextField>
                </div>
              )}

              <div className="lc-form-row">
                <div className="vt-col is-4" data-label="amount">
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div className="lc-form-label">
                          {t('common.LcForm.label.amount')}
                          {this.renderFieldHintIcon('amount')(toggleHint)}
                        </div>
                        <Currency
                          name="amount"
                          changed={(() => {
                            if (canEdit) {
                              return this.isFieldModified('amount');
                            }
                            return this.isFieldAmended('amount');
                          })()}
                          disabled={{
                            currency:
                              (!canCreate && !canEdit) ||
                              AMENDMENT_FORM_NAME_LIST.includes(
                                this.state.form
                              ), // follow amount, but disable in amendment
                            amount: !canCreate && !canEdit
                          }}
                          error={{
                            amount: this.hasFieldError('amount')
                          }}
                          value={this.state.formInput.amount}
                          onChange={e =>
                            this.onValueChange('amount', e.target.value)
                          }
                        />
                        {isHintOpen &&
                          this.renderFieldHintContent('amount')(toggleHint)}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>

                <div className="vt-col is-4" data-label="tolerance">
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div className="lc-form-label">
                          {this.addSuffix(
                            'common.LcForm.label.tolerance',
                            I18N_KEY_OPTIONAL
                          )}
                          {this.renderFieldHintIcon('tolerance')(toggleHint)}
                        </div>
                        <Tolerance
                          name="tolerance"
                          changed={(() => {
                            if (
                              (canEdit && this.isFieldModified('tolerance')) ||
                              this.isFieldAmended('tolerance')
                            ) {
                              return diffTolerance(
                                get(this.state.originalFormInput, 'tolerance'),
                                get(this.state.formInput, 'tolerance')
                              );
                            }
                            return false;
                          })()}
                          disabled={!canCreate && !canEdit}
                          value={this.state.formInput.tolerance}
                          onChange={e => {
                            if (e.target) {
                              this.onValueChange('tolerance', e.target.value);
                            } else if (e.getTarget) {
                              let target = e.getTarget();
                              this.onValueChange('tolerance', target.value);
                            }
                          }}
                        />
                        {isHintOpen &&
                          this.renderFieldHintContent('tolerance')(toggleHint)}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    col: 12,
                    key: 'additionalAmountsCovered',
                    element: 'textarea',
                    maxLength: 1120,
                    label: 'common.LcForm.label.additionalAmountsCovered',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'additionalAmountsCovered'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'additionalAmountsCovered'
                    ),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('additionalAmountsCovered'),
                    value: get(
                      this.state,
                      'formInput.additionalAmountsCovered'
                    ),
                    onChange: this.onInputChange.bind(
                      this,
                      'additionalAmountsCovered'
                    )
                  }}
                </TextField>
              </div>

              <div className="lc-form-row">
                <div
                  data-testid="expiryDate"
                  className="vt-col is-4"
                  data-label="expiryDate"
                >
                  <FieldHintWrapper>
                    {(isHintOpen, toggleHint) => (
                      <>
                        <div className="lc-form-label">
                          {t('common.label.expiryDate')}
                          {this.renderFieldHintIcon('expiryDate')(toggleHint)}
                        </div>
                        <DatePicker
                          className={`${
                            this.hasChange('expiryDate') ? 'is-changed' : ''
                          } ${
                            this.hasFieldError('expiryDate') ? 'is-error' : ''
                          }`}
                          disabled={!canCreate && !canEdit}
                          customInput={
                            <CustomDatePicker
                              changed={
                                (canEdit &&
                                  this.isFieldModified('expiryDate')) ||
                                this.isFieldAmended('expiryDate')
                              }
                            />
                          }
                          tabIndex={-1}
                          dateFormat="yy/MM/dd"
                          selected={dateStringToLocalDateTime(
                            get(this.state, 'formInput.expiryDate')
                          )}
                          minDate={new Date()}
                          onChange={date =>
                            this.onValueChange(
                              'expiryDate',
                              dateTimeToDateString(date)
                            )
                          }
                        />
                        {isHintOpen &&
                          this.renderFieldHintContent('expiryDate')(toggleHint)}
                      </>
                    )}
                  </FieldHintWrapper>
                </div>
                <div className="vt-col is-4" data-label="issueDate">
                  <div className="lc-form-label">
                    {t('common.label.issuedDate')}
                  </div>
                  <input
                    className="lc-form-input"
                    type="text"
                    value={
                      this.props.originalData?.issueDate
                        ? timestampToDateStringWithTimezone(
                            this.props.originalData.issueDate,
                            this.props.originalData.props?.timezoneId,
                            'yy/MM/dd'
                          )
                        : ''
                    }
                    disabled
                  />
                </div>
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    col: 8,
                    key: 'placePresentation',
                    element: 'textarea',
                    maxLength: 232,
                    label: 'common.LcForm.label.placePresentation',
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('placePresentation'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('placePresentation'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('placePresentation'),
                    hasError: this.hasFieldError('placePresentation'),
                    value: get(this.state, 'formInput.placePresentation'),
                    onChange: this.onInputChange.bind(this, 'placePresentation')
                  }}
                </TextField>
              </div>
            </div>
          </Accordion>

          <Accordion
            header={'common.LcForm.label.shipmentDetails'}
            isExpanded={this.state.isSectionOpenMap.shippingDetails}
          >
            <div className="lc-form-section-body has-padding-horizontal">
              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 4,
                    key: 'partialShipment',
                    label: this.addSuffix(
                      'common.LcForm.label.partialShipment',
                      I18N_KEY_OPTIONAL
                    ),
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('partialShipment'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('partialShipment'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('partialShipment'),
                    options: EnumPipe.parse(this.state.partialShipmentOptions),
                    value: get(this.state, 'formInput.partialShipment'),
                    onChange: this.onValueChange.bind(this, 'partialShipment'),
                    enableDefaultOption: true,
                    enableTranslation: true
                  }}
                </SelectField>
                <SelectField>
                  {{
                    col: 4,
                    key: 'transShipment',
                    label: this.addSuffix(
                      'common.LcForm.label.transShipment',
                      I18N_KEY_OPTIONAL
                    ),
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('transShipment'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('transShipment'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('transShipment'),
                    options: EnumPipe.parse(this.state.transhipmentOptions),
                    value: get(this.state, 'formInput.transShipment'),
                    onChange: this.onValueChange.bind(this, 'transShipment'),
                    enableDefaultOption: true,
                    enableTranslation: true
                  }}
                </SelectField>
              </div>

              <div className="lc-form-row">
                <SelectField>
                  {{
                    col: 4,
                    key: 'shipment',
                    label: 'common.LcForm.label.shipment',
                    renderFieldHintIcon: this.renderFieldHintIcon('shipment'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('shipment'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('shipment'),
                    hasError: this.hasFieldError('shipment'),
                    options: [
                      {
                        value: 'LATEST_DATE_OF_SHIPMENT',
                        label: 'common.label.latestDateOfShipment'
                      },
                      {
                        value: 'SHIPMENT_PERIOD',
                        label: 'common.label.shipmentPeriod'
                      }
                    ],
                    value: get(this.state, 'formInput.shipment'),
                    onChange: this.onShipmentChange,
                    enableDefaultOption: false,
                    enableTranslation: true
                  }}
                </SelectField>
                {selectedShipmentType === 'LATEST_DATE_OF_SHIPMENT' &&
                  isShipmentDateSelected && (
                    <div className="vt-col is-4" data-testid="lastShipmentDate">
                      <FieldHintWrapper>
                        {(isHintOpen, toggleHint) => (
                          <>
                            <label
                              className="lc-form-label"
                              htmlFor="LATEST_DATE_OF_SHIPMENT"
                              data-label="lastShipmentDate"
                            >
                              {t('common.label.suffix', {
                                value: t('common.label.latestDateOfShipment'),
                                suffix: t('common.label.dateFormat')
                              })}
                              {this.renderFieldHintIcon('lastShipmentDate')(
                                toggleHint
                              )}
                            </label>
                            <DatePicker
                              className={`${
                                this.hasChange('lastShipmentDate')
                                  ? 'is-changed'
                                  : ''
                              } ${
                                this.hasFieldError('lastShipmentDate')
                                  ? 'is-error'
                                  : ''
                              }`}
                              disabled={
                                (!canCreate && !canEdit) ||
                                !isShipmentDateSelected
                              }
                              customInput={
                                <CustomDatePicker
                                  changed={
                                    (canEdit &&
                                      this.isFieldModified(
                                        'lastShipmentDate'
                                      )) ||
                                    this.isFieldAmended('lastShipmentDate')
                                  }
                                />
                              }
                              tabIndex={1}
                              dateFormat="yy/MM/dd"
                              placeholder="YY/MM/DD"
                              selected={dateStringToLocalDateTime(
                                get(this.state, 'formInput.lastShipmentDate')
                              )}
                              onChange={date =>
                                this.onValueChange(
                                  'lastShipmentDate',
                                  dateTimeToDateString(date)
                                )
                              }
                            />
                            {isHintOpen &&
                              this.renderFieldHintContent('lastShipmentDate')(
                                toggleHint
                              )}
                          </>
                        )}
                      </FieldHintWrapper>
                    </div>
                  )}
                {selectedShipmentType === 'SHIPMENT_PERIOD' &&
                  isShipmentPeriodFilled && (
                    <div className="vt-col is-8">
                      <TextField>
                        {{
                          key: 'shipmentPeriod',
                          maxLength: 52000,
                          element: 'textarea',
                          label: 'common.label.shipmentPeriod',
                          renderFieldHintIcon:
                            this.renderFieldHintIcon('shipmentPeriod'),
                          renderFieldHintContent:
                            this.renderFieldHintContent('shipmentPeriod'),
                          disabled: !canCreate && !canEdit,
                          hasChange: this.hasChange('shipmentPeriod'),
                          hasError: this.hasFieldError('shipmentPeriod'),
                          value: get(this.state, 'formInput.shipmentPeriod'),
                          onChange: this.onInputChange.bind(
                            this,
                            'shipmentPeriod'
                          )
                        }}
                      </TextField>
                    </div>
                  )}
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    col: 12,
                    key: 'goods',
                    element: 'textarea',
                    maxLength: 52000,
                    label: this.addSuffix(
                      'common.LcForm.label.goods',
                      'common.label.includeIncoterms'
                    ),
                    renderFieldHintIcon: this.renderFieldHintIcon('goods'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('goods'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('goods'),
                    hasError: this.hasFieldError('goods'),
                    value: get(this.state, 'formInput.goods'),
                    onChange: this.onInputChange.bind(this, 'goods')
                  }}
                </TextField>
              </div>

              <div
                className="mt-20 lc-form-present-period"
                data-label="periodPresentation"
              >
                <div className="lc-form-label">
                  {this.addSuffix(
                    'common.LcForm.label.periodPresentation',
                    I18N_KEY_OPTIONAL
                  )}
                </div>
                <div>
                  <span>
                    {t('components.LcForm.label.periodPresentation.part1')}{' '}
                    &nbsp;
                  </span>
                  <div
                    className="vt-col is-2"
                    style={{ display: 'inline-block', paddingRight: '15px' }}
                  >
                    <FieldHintWrapper>
                      {(isHintOpen, toggleHint) => (
                        <>
                          <div className="lc-form-label">
                            &nbsp;
                            {this.renderFieldHintIcon('periodPresentation')(
                              toggleHint
                            )}
                          </div>
                          <input
                            style={{ width: '100%' }}
                            data-testid="periodPresentation"
                            className={classNames({
                              'lc-form-input': true,
                              'lc-form-xxs-input': true,
                              'is-changed':
                                (canEdit &&
                                  this.isFieldModified('periodPresentation')) ||
                                this.isFieldAmended('periodPresentation')
                            })}
                            disabled={!canCreate && !canEdit}
                            type="text"
                            onDrop={filterNumbersOnly}
                            onPaste={filterNumbersOnly}
                            onKeyPress={filterNumbersOnly}
                            value={
                              this.state.formInput.periodPresentation || ''
                            }
                            onChange={e =>
                              this.onValueChange(
                                'periodPresentation',
                                e.target.value
                              )
                            }
                            min="1"
                            max="999"
                          />
                          {isHintOpen &&
                            this.renderFieldHintContent('periodPresentation')(
                              toggleHint
                            )}
                        </>
                      )}
                    </FieldHintWrapper>
                  </div>

                  <span>
                    &nbsp;{' '}
                    {t('components.LcForm.label.periodPresentation.part2')}{' '}
                  </span>
                  <div
                    className="vt-col is-2"
                    style={{
                      display: 'inline-block',
                      verticalAlign: 'bottom',
                      paddingRight: '15px'
                    }}
                  >
                    <FieldHintWrapper>
                      {(isHintOpen, toggleHint) => (
                        <>
                          <div className="lc-form-label">
                            &nbsp;
                            {this.renderFieldHintIcon('typeOfPresentation')(
                              toggleHint
                            )}
                          </div>
                          <Textbox
                            style={{ width: '100%' }}
                            type="text"
                            maxLength={'512'}
                            element="textarea"
                            data-label="typeOfPresentation"
                            data-testid="typeOfPresentation"
                            className={classNames({
                              'lc-form-input': true,
                              'lc-form-xs-input': true,
                              'is-changed':
                                (canEdit &&
                                  this.isFieldModified('typeOfPresentation')) ||
                                this.isFieldAmended('typeOfPresentation')
                            })}
                            disabled={!canCreate && !canEdit}
                            value={
                              this.state.formInput.typeOfPresentation || ''
                            }
                            onChange={e =>
                              this.onValueChange(
                                'typeOfPresentation',
                                e.target.value
                              )
                            }
                            minRows={1}
                          />
                          {isHintOpen &&
                            this.renderFieldHintContent('typeOfPresentation')(
                              toggleHint
                            )}
                        </>
                      )}
                    </FieldHintWrapper>
                  </div>

                  <span>
                    {' '}
                    {t('components.LcForm.label.periodPresentation.part3')}
                  </span>
                </div>
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    col: 12,
                    key: 'placeOfTakingInCharge',
                    element: 'textarea',
                    maxLength: 520,
                    label: this.addSuffix(
                      'common.LcForm.label.placeOfTakingInCharge',
                      I18N_KEY_OPTIONAL
                    ),
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'placeOfTakingInCharge'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'placeOfTakingInCharge'
                    ),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('placeOfTakingInCharge'),
                    value: get(this.state, 'formInput.placeOfTakingInCharge'),
                    onChange: this.onInputChange.bind(
                      this,
                      'placeOfTakingInCharge'
                    )
                  }}
                </TextField>
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    col: 12,
                    key: 'portLoading',
                    element: 'textarea',
                    maxLength: 520,
                    label: this.addSuffix(
                      'common.LcForm.label.portLoading',
                      I18N_KEY_OPTIONAL
                    ),
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('portLoading'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('portLoading'),
                    disabled: !(canCreate || canEdit),
                    hasChange: this.hasChange('portLoading'),
                    value: get(this.state, 'formInput.portLoading'),
                    onChange: this.onInputChange.bind(this, 'portLoading')
                  }}
                </TextField>
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'portDischarge',
                    label: this.addSuffix(
                      'common.LcForm.label.portDischarge',
                      I18N_KEY_OPTIONAL
                    ),
                    element: 'textarea',
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('portDischarge'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('portDischarge'),
                    col: 12,
                    hasChange: this.hasChange('portDischarge'),
                    disabled: !(canCreate || canEdit),
                    value: get(this.state, 'formInput.portDischarge'),
                    onChange: this.onInputChange.bind(this, 'portDischarge'),
                    maxLength: 520
                  }}
                </TextField>
              </div>

              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'placeOfFinalDestination',
                    label: this.addSuffix(
                      'common.LcForm.label.placeOfFinalDestination',
                      I18N_KEY_OPTIONAL
                    ),
                    element: 'textarea',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'placeOfFinalDestination'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'placeOfFinalDestination'
                    ),
                    col: 12,
                    hasChange: this.hasChange('placeOfFinalDestination'),
                    disabled: !(canCreate || canEdit),
                    value: get(this.state, 'formInput.placeOfFinalDestination'),
                    onChange: this.onInputChange.bind(
                      this,
                      'placeOfFinalDestination'
                    ),
                    maxLength: 520
                  }}
                </TextField>
              </div>
            </div>
          </Accordion>

          <Accordion
            header={'common.LcForm.label.dcDetails'}
            isExpanded={this.state.isSectionOpenMap.documentDetails}
          >
            <div className="lc-form-section-body has-padding-horizontal">
              <RequiredDocumentsInput
                documentsRequired={get(
                  this.state.formInput,
                  'documentsRequired',
                  []
                )}
                otherDocumentsRequired={get(
                  this.state.formInput,
                  'otherDocumentsRequired',
                  []
                )}
                onDocumentsRequiredChange={this.onValueChange.bind(
                  this,
                  'documentsRequired'
                )}
                onOtherDocumentsRequiredChange={this.onValueChange.bind(
                  this,
                  'otherDocumentsRequired'
                )}
                disabled={!canCreate && !canEdit}
                renderFieldHintIcon={this.renderFieldHintIcon}
                renderFieldHintContent={this.renderFieldHintContent}
                amendments={isShowAmendment ? this.state.amendments : {}}
                validationErrors={this.props.validationErrors}
                contractVersion={this.getContractVersion()}
              />

              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'detailsCharges',
                    label: this.addSuffix(
                      'common.LcForm.label.detailsCharges',
                      I18N_KEY_OPTIONAL
                    ),
                    element: 'textarea',
                    renderFieldHintIcon:
                      this.renderFieldHintIcon('detailsCharges'),
                    renderFieldHintContent:
                      this.renderFieldHintContent('detailsCharges'),
                    col: 12,
                    hasChange: this.hasChange('detailsCharges'),
                    disabled: !(canCreate || canEdit),
                    value: get(this.state, 'formInput.detailsCharges'),
                    onChange: this.onInputChange.bind(this, 'detailsCharges'),
                    maxLength: 3120
                  }}
                </TextField>
              </div>
              <div className="lc-form-row">
                <TextField>
                  {{
                    key: 'additionalConditions',
                    label: this.addSuffix(
                      'common.LcForm.label.additionalConditions',
                      'common.label.applicantInput'
                    ),
                    element: 'textarea',
                    renderFieldHintIcon: this.renderFieldHintIcon(
                      'additionalConditions'
                    ),
                    renderFieldHintContent: this.renderFieldHintContent(
                      'additionalConditions'
                    ),
                    col: 12,
                    hasChange: this.hasChange('additionalConditions'),
                    disabled: !(canCreate || canEdit),
                    value: get(this.state, 'formInput.additionalConditions'),
                    onChange: this.onInputChange.bind(
                      this,
                      'additionalConditions'
                    ),
                    maxLength: 52000
                  }}
                </TextField>
              </div>
              {isIssuedDCRefDisabled &&
                get(this.state, 'formInput.issuerClause.content') && (
                  <div className="lc-form-row">
                    <TextField>
                      {{
                        col: 12,
                        key: 'issuerClause.content',
                        element: 'textarea',
                        maxLength: 6240,
                        label: this.addSuffix(
                          'common.LcForm.label.additionalConditions',
                          'common.label.issuingBankInput'
                        ),
                        renderFieldHintIcon: this.renderFieldHintIcon(
                          'issuerClause.content'
                        ),
                        renderFieldHintContent: this.renderFieldHintContent(
                          'issuerClause.content'
                        ),
                        hasChange: this.hasChange('issuerClause.content'),
                        disabled: ![
                          AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
                          AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName,
                          AMENDMENT_STATUS.EDIT_APPLICANT.formName,
                          AMENDMENT_STATUS.EDIT_BENEFICIARY.formName
                        ].includes(this.state.form),
                        value: get(
                          this.state,
                          'formInput.issuerClause.content'
                        ),
                        onChange: this.onInputChange.bind(
                          this,
                          'issuerClause.content'
                        )
                      }}
                    </TextField>
                  </div>
                )}
              {isIssuedDCRefDisabled && (
                <div className="lc-form-row">
                  <TextField>
                    {{
                      col: 12,
                      key: 'instructionsToPayingBank',
                      element: 'textarea',
                      label: 'common.LcForm.label.instructionsToPayingBank',
                      renderFieldHintIcon: this.renderFieldHintIcon(
                        'instructionsToPayingBank'
                      ),
                      renderFieldHintContent: this.renderFieldHintContent(
                        'instructionsToPayingBank'
                      ),
                      disabled: (() => {
                        const isMaker = userService.maker;
                        const isIssuerActable =
                          [USER_ROLE.issuingBank].includes(
                            userService.currentRole
                          ) &&
                          [
                            AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK.formName
                          ].includes(this.state.form);
                        const versionCompatible = isVersionCompatible(
                          Feature.AmendInstructionToPayingBank,
                          this.props.contractVersion
                        );
                        return !(
                          isMaker &&
                          isIssuerActable &&
                          versionCompatible
                        );
                      })(),
                      onChange: this.onInputChange.bind(
                        this,
                        'instructionsToPayingBank'
                      ),
                      value: get(
                        this.state,
                        'formInput.instructionsToPayingBank'
                      )
                    }}
                  </TextField>
                </div>
              )}
            </div>
          </Accordion>

          {(() => {
            if (
              !isIssuedDCRefDisabled ||
              !isAdvisedDCRefDisabled ||
              !isConfirmedDCRefDisabled ||
              !isAvailabledDCRefDisabled
            ) {
              return (
                <Accordion header={'common.LcForm.label.dcReference'}>
                  <div className="lc-form-section-body has-padding-horizontal">
                    {!isIssuedDCRefDisabled && (
                      <React.Fragment>
                        <div className="lc-form-row">
                          <TextField>
                            {{
                              col: 8,
                              key: 'issuedLCRef',
                              label: 'common.label.issuedDcReference',
                              disabled: isIssuedDCRefDisabled,
                              value: get(this.state, 'formInput.issuedLCRef'),
                              onChange: this.onInputChange.bind(
                                this,
                                'issuedLCRef'
                              ),
                              maxLength: 16
                            }}
                          </TextField>
                        </div>
                        <div className="lc-form-row">
                          <TextField>
                            {{
                              col: 8,
                              key: 'issuerClause.content',
                              label: this.addSuffix(
                                'common.LcForm.label.additionalConditions',
                                'common.label.issuingBankInput'
                              ),
                              element: 'textarea',
                              className: 'vt-input',
                              value: get(
                                this.state,
                                'formInput.issuerClause.content'
                              ),
                              onChange: this.onInputChange.bind(
                                this,
                                'issuerClause.content'
                              ),
                              maxLength: 6240,
                              disabled: (() => {
                                const isMaker = userService.maker;
                                const isCorpActable =
                                  [
                                    USER_ROLE.applicant,
                                    USER_ROLE.beneficiary
                                  ].includes(userService.currentRole) &&
                                  [
                                    AMENDMENT_STATUS.PROPOSAL_APPLICANT
                                      .formName,
                                    AMENDMENT_STATUS.PROPOSAL_BENEFICIARY
                                      .formName
                                  ].includes(this.state.form);
                                const isIssuerActable =
                                  [USER_ROLE.issuingBank].includes(
                                    userService.currentRole
                                  ) &&
                                  [
                                    'issuingBankDraftEdit',
                                    'issuingBankEdit',
                                    AMENDMENT_STATUS.ENDORSEMENT_ISSUING_BANK
                                      .formName
                                  ].includes(this.state.form);

                                return !(
                                  isMaker &&
                                  (isCorpActable || isIssuerActable)
                                );
                              })()
                            }}
                          </TextField>
                        </div>
                        <div className="lc-form-row">
                          <TextField>
                            {{
                              col: 8,
                              key: 'instructionsToPayingBank',
                              element: 'textarea',
                              className: 'vt-input',
                              label:
                                'common.LcForm.label.instructionsToPayingBank',
                              disabled: isIssuedDCRefDisabled,
                              value: get(
                                this.state,
                                'formInput.instructionsToPayingBank'
                              ),
                              onChange: this.onInputChange.bind(
                                this,
                                'instructionsToPayingBank'
                              ),
                              maxLength: 6240
                            }}
                          </TextField>
                        </div>
                      </React.Fragment>
                    )}
                    {!isConfirmedDCRefDisabled && (
                      <div className="lc-form-row">
                        <TextField>
                          {{
                            key: 'confirmedLCRef',
                            label: 'common.label.confirmingBankDcReference',
                            col: 8,
                            disabled: isConfirmedDCRefDisabled,
                            value: get(this.state, 'formInput.confirmedLCRef'),
                            onChange: this.onInputChange.bind(
                              this,
                              'confirmedLCRef'
                            ),
                            maxLength: 16
                          }}
                        </TextField>
                      </div>
                    )}
                    {!isAvailabledDCRefDisabled && (
                      <div className="lc-form-row">
                        <TextField>
                          {{
                            key: 'availableWithLCRef',
                            label: 'common.label.nominatedBankDcReference',
                            col: 8,
                            disabled: isAvailabledDCRefDisabled,
                            value: get(
                              this.state,
                              'formInput.availableWithLCRef'
                            ),
                            onChange: this.onInputChange.bind(
                              this,
                              'availableWithLCRef'
                            ),
                            maxLength: 16
                          }}
                        </TextField>
                      </div>
                    )}
                    {!isAdvisedDCRefDisabled && (
                      <div className="lc-form-row">
                        <TextField>
                          {{
                            key: 'advisedLCRef',
                            label: 'common.label.advisedDcReference',
                            col: 8,
                            disabled: isAdvisedDCRefDisabled,
                            value: get(this.state, 'formInput.advisedLCRef'),
                            onChange: this.onInputChange.bind(
                              this,
                              'advisedLCRef'
                            ),
                            maxLength: 16
                          }}
                        </TextField>
                      </div>
                    )}
                  </div>
                </Accordion>
              );
            }
          })()}

          {this.state.form !== 'template' && (
            <Accordion
              header={'common.label.suffix'}
              headerParams={{
                value: t('common.LcForm.label.attachments'),
                suffix: t('common.text.uploadRestrictions')
              }}
              subHeader={'common.LcForm.label.attachments.subHeader'}
              isExpanded={this.state.isSectionOpenMap.attachments}
            >
              <div className="lc-form-section-body has-padding-horizontal">
                <AttachmentSection
                  currentFiles={this.props.currentFiles}
                  previousFiles={this.props.previousFiles}
                  canUpload={canCreate || canEdit}
                  canRemove={canCreate || canEdit}
                  highlightChanges={this.canShowAmendment()}
                  onFileChange={this.changeFile}
                />
              </div>
            </Accordion>
          )}
        </form>
        <LCCancellationAction
          lcCancellationId={this.state.lcCancellationId}
          draftId={this.props.draftId}
          draft={this.props.draft}
          history={this.props.history}
        />
      </>
    );
  }
}

const StyledSectionSeparator = styled(SectionSeparator)`
  margin-top: 15px;
`;

const mapStateToProps = state => ({
  memberMap: identityMapSelector(state),
  cordaVersionMap: cordaVersionMapSelector(state),
  currentIdentity: currentIdentitySelector(state)
});

export default compose(
  withRouter,
  withTranslation(),
  connect(mapStateToProps)
)(LcForm);
