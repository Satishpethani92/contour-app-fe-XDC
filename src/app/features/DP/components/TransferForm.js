import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TransferMode, TransferModeI18N } from 'src/types';
import { useContractVersion } from 'src/appv2/components/ContractVersionProvider';
import { isVersionCompatible, Feature } from 'src/appv2/utils/version';

import { TextField } from '../../../components/Common/Field';
import FieldHintIcon from '../../../components/Common/FieldHintIcon';
import Select from '../../../components/Common/Select';
import { classNames } from '../../../services';

import { FieldTitleItem } from './Elements';

const optionEntryBuilder = t => value => ({
  label: t(TransferModeI18N[value]),
  value
});

const optionsListBuilder =
  (t, lcVersion) =>
  (
    baseOptions, // : TransferModeType[],
    extendedOptions // : { [feature: FeatureType]: TransferModeType[] }
  ) =>
    Object.entries(extendedOptions).reduce(
      (optionsList, [feature, subList]) => {
        if (isVersionCompatible(feature, lcVersion)) {
          return optionsList.concat(subList.map(optionEntryBuilder(t)));
        }
        return optionsList;
      },
      baseOptions.map(optionEntryBuilder(t))
    );

const TransferForm = ({
  transferReference,
  transferMode,
  missingItems,
  onModeChange,
  onReferenceChange,
  disabled,
  loading
}) => {
  const { t } = useTranslation();
  const lcVersion = useContractVersion();
  const isModeOfTransferMissing = missingItems.includes('transferMode');

  const options = useMemo(() => {
    const list = optionsListBuilder(t, lcVersion)(
      [
        TransferMode.TRANSFER_MODE_BOLERO,
        TransferMode.TRANSFER_MODE_CARGOX,
        TransferMode.TRANSFER_MODE_COURIER,
        TransferMode.TRANSFER_MODE_ESSDOCS,
        TransferMode.TRANSFER_MODE_REGISTERED_MAIL,
        TransferMode.TRANSFER_MODE_WAVE_BL
      ],
      {
        [Feature.DPTransferModeTradeLens]: [
          TransferMode.TRANSFER_MODE_TRADELENS
        ]
      }
    ).sort((a, b) => (a.label.toLowerCase() < b.label.toLowerCase() ? -1 : 1));
    list.push(optionEntryBuilder(t)(TransferMode.TRANSFER_MODE_OTHER));
    return list;
  }, [t, lcVersion]);

  return (
    <>
      <div className="lc-form-row">
        <div className="vt-col is-4">
          <div className="lc-form-label">
            <FieldTitleItem>
              {t(
                'features.DP.components.FormOfTransferredOutsideContour.label.transferMode'
              )}
            </FieldTitleItem>
            {isModeOfTransferMissing && <FieldHintIcon type="danger" />}
          </div>

          <Select
            className={classNames({
              'lc-form-input': true,
              'is-error': isModeOfTransferMissing
            })}
            value={transferMode}
            onChange={onModeChange}
            disabled={disabled || loading}
            options={options}
          />
        </div>
      </div>
      <div className="lc-form-row">
        <div className="vt-col is-4">
          <div className="lc-form-label">
            <FieldTitleItem>
              {t('common.label.suffix', {
                value: t(
                  'features.DP.components.FormOfTransferredOutsideContour.label.transferReference'
                ),
                suffix: t('common.label.optional')
              })}
            </FieldTitleItem>
          </div>
          <TextField>
            {{
              key: 'transferReference',
              element: 'textarea',
              disabled: disabled || loading,
              value: transferReference,
              onChange: onReferenceChange,
              placeholder:
                'You may enter multiple reference numbers, separated by a comma'
            }}
          </TextField>
        </div>
      </div>
    </>
  );
};

export default TransferForm;
