import Textbox from 'Components/Common/Textbox';
import { merge, isEmpty } from 'lodash';
import { nameParser } from 'Pipes';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { classNames } from 'Services';
import {
  cordaVersionMapSelector,
  identityMapSelector
} from 'src/appv2/modules/identity';
import { defaultPlaceHolder } from '../../../../../constant/Select';
import { TextField } from '../../../../Common/Field';
import Select from '../../../../Common/Select';
import { formatFieldPath } from '../utils';
import { isPartyCompatibleWithContractVersion } from '../../../../../../appv2/utils/version/utils';

const AvailableByAcceptanceForm = ({
  typeCreditsMap,
  content = {},
  bankOptions = [],
  amendments = {},
  contractVersion,
  isFormEditable,
  isFieldModified,
  disabled,
  hasFieldError,
  onChange,
  typeCredit,
  id
}) => {
  const { t } = useTranslation();
  const memberMap = useSelector(identityMapSelector);
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const typeCreditProps = typeCreditsMap.get(typeCredit).availableCreditsProps;
  const memberSnapShot = content?.membershipMetadataSnapshotMap;
  const memberSnapshotData =
    (!isEmpty(memberSnapShot) && memberSnapShot.get(typeCreditProps.drawee)) ??
    {};

  const handleDraweeChange = drawee => {
    const draweeMetadata = memberMap.get(drawee)?.membershipMetadata;
    const availableCreditsProps = {
      drawee,
      draweeAddress: draweeMetadata?.address,
      draweeSWIFTBIC: draweeMetadata?.aliases?.SWIFT_BIC,
      draweeLegalName: draweeMetadata?.legalName
    };
    typeCreditsMap.set(typeCredit, { typeCredit, availableCreditsProps });
    const merged = merge({}, content, {
      typeCredits: [...typeCreditsMap.values()]
    });

    onChange(merged);
  };

  const handleInputChange = field => event => {
    const mergedProps = {
      ...typeCreditsMap.get(typeCredit).availableCreditsProps,
      [field]: event.target.value
    };
    typeCreditsMap.set(typeCredit, {
      typeCredit,
      availableCreditsProps: mergedProps
    });
    const merged = merge({}, content, {
      typeCredits: [...typeCreditsMap.values()]
    });

    onChange(merged);
  };

  const draftsAtFieldPath = formatFieldPath(typeCredit, 'draftsAt');
  const draweeFieldPath = formatFieldPath(typeCredit, 'drawee');
  const draweeSWIFTBICFieldPath = formatFieldPath(typeCredit, 'draweeSWIFTBIC');
  const draweeLegalNameFieldPath = formatFieldPath(
    typeCredit,
    'draweeLegalName'
  );
  const draweeAddressFieldPath = formatFieldPath(typeCredit, 'draweeAddress');

  return (
    <div className="vt-col">
      <div className="vt-col">
        <>
          <label
            className="lc-form-label"
            htmlFor={id}
            data-label={draftsAtFieldPath}
          >
            {t('common.LcForm.label.draftsAt')}
          </label>
          <Textbox
            data-testid="draftsAt"
            placeholder={t(
              'components.LcForm.section.availableBy.placeholder.specifyTenors'
            )}
            className={classNames({
              'lc-form-input': true,
              'is-changed':
                (isFormEditable && isFieldModified(draftsAtFieldPath)) ||
                amendments[draftsAtFieldPath],
              'is-error': hasFieldError(draftsAtFieldPath)
            })}
            disabled={disabled}
            type="text"
            key={typeCredit}
            value={typeCreditProps.draftsAt || ''}
            onChange={handleInputChange('draftsAt')}
            maxLength="840"
          />
        </>
      </div>
      <div className="vt-col mt-10">
        <>
          <div className="lc-form-label" data-label={draweeFieldPath}>
            {t('components.LcForm.section.availableBy.text.draweeBank')}
          </div>
          <Select
            className={classNames({
              'lc-form-select': true,
              'lc-form-select-changed':
                (isFormEditable && isFieldModified(draweeFieldPath)) ||
                amendments[draweeFieldPath],
              'is-error': hasFieldError(draweeFieldPath)
            })}
            disabled={disabled}
            options={bankOptions
              .filter(value =>
                isPartyCompatibleWithContractVersion(
                  value,
                  contractVersion,
                  cordaVersionMap
                )
              )
              .map(x => ({ value: x, label: nameParser.beautify(x) }))}
            value={typeCreditProps.drawee || null}
            isClearable={false}
            backspaceRemovesValue={false}
            placeholder={t(defaultPlaceHolder)}
            onChange={handleDraweeChange}
          />
        </>
      </div>
      {typeCreditProps.draweeSWIFTBIC && (
        <div className="vt-col mt-10">
          <TextField>
            {{
              key: 'draweeSWIFTBIC',
              col: 12,
              label: 'common.LcForm.label.draweeSWIFTBIC',
              value:
                typeCreditProps.draweeSWIFTBIC ||
                memberSnapshotData.SWIFT_BIC ||
                '',
              disabled: true,
              hasChange:
                (isFormEditable && isFieldModified(draweeSWIFTBICFieldPath)) ||
                amendments[draweeSWIFTBICFieldPath]
            }}
          </TextField>
        </div>
      )}
      <div className="vt-col mt-10">
        <TextField>
          {{
            key: 'draweeLegalName',
            col: 12,
            label: 'common.LcForm.label.draweeLegalName',
            value:
              typeCreditProps.draweeLegalName ||
              memberSnapshotData.legalName ||
              '',
            disabled: true,
            hasChange:
              (isFormEditable && isFieldModified(draweeLegalNameFieldPath)) ||
              amendments[draweeLegalNameFieldPath]
          }}
        </TextField>
      </div>
      <div className="vt-col mt-10">
        <div className="lc-form-label" data-label={draweeAddressFieldPath}>
          {t('components.LcForm.section.availableBy.text.draweeBankAddress')}
        </div>
        <Textbox
          data-testid="draweeAddress"
          placeholder={t(
            'components.LcForm.section.availableBy.placeholder.specifyDraweeBankAddress'
          )}
          className={classNames({
            'lc-form-input': true,
            'is-changed':
              (isFormEditable && isFieldModified(draweeAddressFieldPath)) ||
              amendments[draweeAddressFieldPath],
            'is-error': hasFieldError(draweeAddressFieldPath)
          })}
          maxLength="1120"
          value={typeCreditProps.draweeAddress || ''}
          disabled={disabled}
          type="text"
          key={typeCredit}
          onChange={handleInputChange('draweeAddress')}
        />
      </div>
    </div>
  );
};

export default AvailableByAcceptanceForm;
