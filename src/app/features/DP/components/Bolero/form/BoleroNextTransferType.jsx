/* eslint-disable react-hooks/exhaustive-deps */

import React, { useCallback, useContext } from 'react';

import BaseSelect from '../../../../../components/Form/common/BaseSelect';
import {
  BOLERO_FORM_STATUS,
  BOLERO_TRANSFER_TYPE
} from '../../../../../constant/Bolero';
import { defaultPlaceHolder } from '../../../../../constant/Select';
import { USER_ROLE } from '../../../../../../appv2/constant/User';
import { nameParser } from '../../../../../pipes';
import { userService } from '../../../../../services';

import { BoleroFormContext } from './BoleroForm';

const BoleroNextTransferType = props => {
  const {
    metaData,
    currentStatus,
    value = {},
    disabled,
    id = metaData.name,
    onChange
  } = props;

  const { parties = new Map() } = useContext(BoleroFormContext);
  const myIdentity = userService.identity;
  const options = [...new Set(parties.values())]
    .filter(party => party !== myIdentity)
    .map(party => ({
      value: party,
      label: nameParser.beautify(party)
    }));

  const selectedOption =
    options.find(it => it.value === value.endorsee) ||
    (value.endorsee
      ? { label: nameParser.beautify(value.endorsee), value: value.endorsee }
      : value.endorsee);

  const handleTypeChange = useCallback(
    e => onChange({ type: e.target.value }),
    [onChange]
  );
  const handleEndorseeChange = useCallback(
    endorseeInput => onChange({ type: value.type, endorsee: endorseeInput }),
    [onChange]
  );
  const handleTransferToApplicantChange = useCallback(
    e =>
      onChange({
        type: e.target.value,
        endorsee: parties.get(USER_ROLE.applicant)
      }),
    [onChange, parties]
  );

  return (
    <>
      <div className="has-margin-vertical-small">
        <label
          htmlFor={`${id}_type_${BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT}`}
          className="vt-checkbox"
        >
          <input
            id={`${id}_type_${BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT}`}
            className="lc-form-radio"
            type="radio"
            name="metaData.name"
            value={BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT}
            checked={value.type === BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT}
            onChange={handleTypeChange}
            disabled={disabled}
          />
          <span>
            Blank endorsement: This function indicates that no specified party
            will be endorsed of the eBL, removing any endorsement if needed.
          </span>
        </label>
      </div>
      {currentStatus === BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT && (
        <>
          <div className="has-margin-vertical-small">
            <label
              htmlFor={`${id}_type_${BOLERO_TRANSFER_TYPE.TO_ORDER}`}
              className="vt-checkbox"
            >
              <input
                id={`${id}_type_${BOLERO_TRANSFER_TYPE.TO_ORDER}`}
                className="lc-form-radio"
                type="radio"
                name={metaData.name}
                value={BOLERO_TRANSFER_TYPE.TO_ORDER}
                checked={value.type === BOLERO_TRANSFER_TYPE.TO_ORDER}
                onChange={handleTypeChange}
                disabled={disabled}
              />
              <span>
                To order: This function enables you to endorse the eBL to the
                order of a named third party.
              </span>
            </label>
          </div>
          {value.type === BOLERO_TRANSFER_TYPE.TO_ORDER && (
            <div className="lc-form-row">
              <div className="vt-col is-4">
                <div className="flex">
                  <div className="lc-form-label flex-1">To order party</div>
                </div>
                <BaseSelect
                  {...props}
                  disabled={props.disabled}
                  id={`${id}_endorsee`}
                  options={options}
                  value={selectedOption}
                  placeholder={defaultPlaceHolder}
                  onChange={handleEndorseeChange}
                  backspaceRemovesValue={false}
                />
              </div>
            </div>
          )}
        </>
      )}
      {currentStatus === BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT && (
        <div className="has-margin-vertical-small">
          <label
            htmlFor={`${id}_type_${BOLERO_TRANSFER_TYPE.TO_ORDER}`}
            className="vt-checkbox"
          >
            <input
              id={`${id}_type_${BOLERO_TRANSFER_TYPE.TO_ORDER}`}
              className="lc-form-radio"
              type="radio"
              name={metaData.name}
              value={BOLERO_TRANSFER_TYPE.TO_ORDER}
              checked={value.type === BOLERO_TRANSFER_TYPE.TO_ORDER}
              onChange={handleTransferToApplicantChange}
              disabled={disabled}
            />
            <span>
              To order: This function enables you to endorse the eBL to the
              order of {nameParser.beautify(parties.get(USER_ROLE.applicant))}.
            </span>
          </label>
        </div>
      )}
    </>
  );
};

export default BoleroNextTransferType;
