import { AlertProps, AlertType } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { useFieldState } from 'src/appv2/components/Form';
import { cordaVersionMapSelector } from 'src/appv2/modules/identity';
import {
  FormFlowSectionType,
  NotOnContour,
  PartyDetailsFieldsKey
} from '../form';
import { useAppI18nContext } from '../i18n';
import useFormFlow from './useFormFlow';
import useFormValue from './useFormValue';
import compareVersions from 'compare-versions';
import { bnoVersionSelector } from '../redux';
import { BnoProducts } from '../../../enum';
import { versionSelector } from '../../../redux';

export default (
  section: FormFlowSectionType,
  parties: PartyDetailsFieldsKey[]
): Record<string, AlertProps> | undefined => {
  const t = useAppI18nContext();
  const { formFlowConfig } = useFormFlow();
  const { formValue } = useFormValue();
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const { readOnly: contextReadOnly } = useFieldState();

  const isSectionAllowedToShowAlert =
    formFlowConfig?.sections[section]?.showAlerts;
  const alerts: Record<string, AlertProps> = {};

  const documentVersion = useSelector(versionSelector);
  const designatedVersion = useSelector(bnoVersionSelector)?.contents.find(
    v => v.product === BnoProducts.DC
  )?.cordappVersion;

  const referenceVersion = documentVersion || designatedVersion;

  if (isSectionAllowedToShowAlert && !contextReadOnly) {
    // Map over formParty instead of parties
    parties.forEach(party => {
      const x500Value = formValue[party.x500];
      const partyVersion = cordaVersionMap.get(x500Value)?.cordappVersion;
      const [partyRole] = party.x500.split('.');

      if (
        partyVersion &&
        referenceVersion &&
        compareVersions(partyVersion, referenceVersion) < 0
      ) {
        alerts[party.x500] = {
          type: AlertType.Warning,
          message: t('alert_partyOnLowerVersionInline', {
            party: t(`common.label.${partyRole}`) || x500Value
          })
        };
      }

      const isExternalPartySelected = formValue[party.x500] === NotOnContour;
      if (isExternalPartySelected)
        alerts[party.x500] = {
          type: AlertType.Informational,
          message: t('alert:externalPartySelected', {
            party: t(`field_${party.x500}`),
            productName: process.env.PRODUCT_NAME
          })
        };
    });
  }
  return alerts;
};
