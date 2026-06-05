import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  CompatibilityResult,
  mapVersionCompatibility,
  partiesToX500
} from 'src/appv2/components/Form/utils/transform';
import { cordaVersionMapSelector } from 'src/appv2/modules/identity';
import { objectEntries, objectValues } from 'src/appv2/utils/object';
import partyStates, { UserParties } from 'src/appv2/utils/status/userParties';
import { useAppDispatch } from 'src/store';
import {
  DcFlowType,
  Identity,
  Nullable,
  UserPartiesAllowedToBeExternalType,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  NotOnContour,
  PartyDetailsFieldsKey,
  getAlPartyAddressKey,
  getAlPartyFieldsKey,
  isReferAddressToAdditional
} from '../form';
import { useAppI18nContext } from '../i18n';
import {
  DocumentCreditFlow,
  DocumentCreditFormIdentity,
  DocumentCreditFormParties,
  bnoVersionSelector,
  determineFormVersion,
  flowDataSelector,
  formPartiesSelector,
  setFormType
} from '../redux';
import useFormValue from './useFormValue';
import { BnoProducts } from '../../../enum';

type FormVersionArgs = {
  [key in Extract<
    UserPartyType,
    'applicant' | 'beneficiary' | 'issuingBank'
  >]?: Identity;
};

type FormTypeDeciderParties = {
  [key in UserPartiesAllowedToBeExternalType]?: Identity;
};

type UseFormPartyReturned = {
  formParty: DocumentCreditFormParties;
  formPartyKeys: Record<keyof DocumentCreditFormParties, PartyDetailsFieldsKey>;
  responderFormParty: DocumentCreditFlow['respondParty'];
  creatorFormParty: Nullable<UserParties<UserPartyType>>;
  getFormIdentityByIdentity: (
    identity: Identity
  ) => Nullable<DocumentCreditFormIdentity>;
  getLowerPartiesMap: (referenceVersion?: string) => string[];
  setPartyFormValue: (
    partyKey: UserPartyType,
    selected: string,
    options: DocumentCreditFormIdentity[],
    isPartyCleared?: boolean
  ) => void;
  resetPartyFormValue: (parties: UserPartyType[]) => void;
  setFormVersion: (selectedIdentities: FormVersionArgs) => void;
  setFormMainFlowType: (selectedIdentities: FormTypeDeciderParties) => void;
};

export default (): UseFormPartyReturned => {
  const [dispatch] = useAppDispatch();
  const formParty = useSelector(formPartiesSelector);
  const { respondParty: responderFormParty, createParty } =
    useSelector(flowDataSelector);
  const { setFormValue, formValue } = useFormValue();
  const t = useAppI18nContext();

  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const productDesignatedVersion = useSelector(bnoVersionSelector);
  const designatedVersion = productDesignatedVersion?.contents.find(
    e => e.product === BnoProducts.DC
  )?.cordappVersion;

  const formPartyKeys = useMemo(getAlPartyFieldsKey, []);

  const creatorFormParty = useMemo(
    () => (createParty ? partyStates(createParty) : undefined),
    [createParty]
  );

  const getFormIdentityByIdentity = useCallback<
    UseFormPartyReturned['getFormIdentityByIdentity']
  >(
    identity =>
      objectValues(formParty).find(
        formIdentity => formIdentity?.x500 === identity
      ),
    [formParty]
  );

  const referToAdditionalCondition = useCallback(
    (
      partyKey: UserPartyType,
      identityAddress?: string,
      options?: {
        isReferred?: boolean;
        isRemoved?: boolean;
      },
      additionalConditionsRef?: string
    ) => {
      if (!options) return;
      const allAddressKeys = getAlPartyAddressKey();
      const addressKey = t(allAddressKeys[partyKey]).toUpperCase();
      let additionalConditions =
        additionalConditionsRef || formValue.additionalConditions || '';
      const addressText =
        `\n+ ${addressKey}:\n${identityAddress}\n`.toUpperCase();

      const startAt = additionalConditions.indexOf(addressKey);
      const endAt = additionalConditions.indexOf('+', startAt);
      const isExist = startAt && startAt !== -1;
      let oldAddress;

      if (options.isRemoved && !isExist) return additionalConditions;

      if (isExist) {
        oldAddress = additionalConditions.slice(
          startAt - 3,
          endAt !== -1 ? endAt - 1 : undefined
        );
        additionalConditions = additionalConditions.replace(
          oldAddress,
          options.isReferred ? addressText : ''
        );
      } else {
        additionalConditions = additionalConditions + addressText;
      }
      setFormValue({
        additionalConditions
      });

      return additionalConditions;
    },
    [formValue, setFormValue, t]
  );

  const setPartyFormValue = useCallback(
    (
      partyKey: UserPartyType,
      selected: string,
      options: DocumentCreditFormIdentity[],
      isPartyCleared?: boolean
    ) => {
      const selectedIdentity = options.find(({ x500 }) => x500 === selected);
      const isApplicant = partyKey === UserParty.applicant;

      if (isApplicant && !selectedIdentity) return;

      const allAddressKeys = getAlPartyAddressKey();

      const fieldKey = formPartyKeys[partyKey];
      const addressKey = t(allAddressKeys[partyKey]);
      const isReferred = isReferAddressToAdditional(selectedIdentity?.address);

      const isRemoved =
        !isPartyCleared &&
        !isReferred &&
        formValue.additionalConditions?.includes(addressKey.toUpperCase());

      let referOptions;

      if (isReferred) {
        referOptions = { isReferred: true };
      } else if (isRemoved) {
        referOptions = { isRemoved: true };
      }

      const addressValue = (() => {
        switch (true) {
          case isReferred:
            return t('text:referToAdditionalConditions');
          case !!formValue[fieldKey.address] && isApplicant:
            return formValue[fieldKey.address];
          default:
            return selectedIdentity?.address;
        }
      })();

      const newFormValue = {
        [fieldKey.x500]: selected,
        [fieldKey.legalName]: selectedIdentity?.legalName,
        [fieldKey.lei]: selectedIdentity?.lei,
        [fieldKey.swiftbei]: selectedIdentity?.swiftbic,
        [fieldKey.address]: addressValue
      };

      referToAdditionalCondition(
        partyKey,
        selectedIdentity?.address,
        referOptions
      );

      setFormValue(newFormValue);
    },
    [formPartyKeys, setFormValue, t, formValue, referToAdditionalCondition]
  );

  const resetPartyFormValue = useCallback(
    (parties: UserPartyType[]) => {
      let additionalConditions = '';
      parties.forEach(party => {
        setPartyFormValue(party, '', [], true);
        additionalConditions = referToAdditionalCondition(
          party,
          undefined,
          {
            isRemoved: true
          },
          additionalConditions
        );
      });
    },
    [setPartyFormValue, referToAdditionalCondition]
  );

  const setFormVersion = useCallback(
    (selectedIdentities: FormVersionArgs) => {
      const { applicant, beneficiary, issuingBank } = formParty;
      const identities = objectEntries({
        applicant,
        beneficiary,
        issuingBank
      }).reduce((accu, [party, formIdentity]) => {
        const identity = selectedIdentities[party] ?? formIdentity?.x500;
        return identity ? [...accu, identity] : accu;
      }, [] as Identity[]);
      dispatch(determineFormVersion({ identities }));
    },
    [dispatch, formParty]
  );

  const setFormMainFlowType = useCallback(
    (selectedIdentities: FormTypeDeciderParties) => {
      const { beneficiary, advisingBank, confirmingBank, availableWithBank } =
        formParty;
      const identities = objectEntries({
        beneficiary,
        advisingBank,
        confirmingBank,
        availableWithBank
      }).reduce((accu, [party, formIdentity]) => {
        const fieldKey = formPartyKeys[party];
        const identity =
          selectedIdentities[party] ??
          formIdentity?.x500 ??
          formValue[fieldKey.x500];
        return identity ? [...accu, identity] : accu;
      }, [] as Identity[]);
      const isNotOnContourSelected = identities.some(
        identity => identity === NotOnContour
      );
      dispatch(
        setFormType(isNotOnContourSelected ? DcFlowType.APPLY : DcFlowType.E2E)
      );
    },
    [dispatch, formParty, formPartyKeys, formValue]
  );

  /**
   * Get the X.500 values for parties (excluding applicant) who
   * are on incompatible versions of Contour
   *
   * @returns X.500 names for parties running incompatible Contour version
   */
  const getLowerPartiesMap: (referenceVersion?: string) => string[] =
    useCallback(
      (referenceVersion = designatedVersion) => {
        if (!referenceVersion) {
          return [];
        }

        const otherPartyX500s = partiesToX500(formParty).filter(
          e => e !== formParty.applicant?.x500
        );

        const versionCompatibilityMap = mapVersionCompatibility(
          otherPartyX500s,
          cordaVersionMap,
          referenceVersion
        );
        const lowerParties = versionCompatibilityMap
          .filter(e => e.compatible === CompatibilityResult.Lower)
          .map(e => e.x500!);

        return lowerParties;
      },
      [formParty, cordaVersionMap, designatedVersion]
    );

  return useMemo(
    (): UseFormPartyReturned => ({
      formParty,
      formPartyKeys,
      responderFormParty,
      creatorFormParty,
      getFormIdentityByIdentity,
      setPartyFormValue,
      resetPartyFormValue,
      setFormVersion,
      setFormMainFlowType,
      getLowerPartiesMap
    }),
    [
      formParty,
      formPartyKeys,
      responderFormParty,
      creatorFormParty,
      getFormIdentityByIdentity,
      setPartyFormValue,
      resetPartyFormValue,
      setFormVersion,
      setFormMainFlowType,
      getLowerPartiesMap
    ]
  );
};
