import React, { useContext } from 'react';

import BaseSelect from '../../../../../components/Form/common/BaseSelect';

import { BoleroFormContext } from './BoleroForm';

const getBoleroSelectLabel = boleroDetailOrProps => {
  let documentOriginRID, generalID, version, shipperRID;
  if (boleroDetailOrProps.docId) {
    // bolero props
    ({
      originatorRID: documentOriginRID,
      generalDocID: generalID,
      version
    } = boleroDetailOrProps.docId);
    shipperRID = boleroDetailOrProps.shipperRID;
  } else {
    // bolero detail
    ({ documentOriginRID, generalID, version } = boleroDetailOrProps);
    shipperRID = boleroDetailOrProps.shipper;
  }

  return `#${documentOriginRID.toLowerCase()} | #${generalID.toLowerCase()} | Ver.${
    version || '1'
  } | Shipper #${shipperRID}`;
};

const BoleroSelect = props => {
  const { boleroList } = useContext(BoleroFormContext);
  const { value } = props;

  const options = boleroList.map(it => ({
    label: getBoleroSelectLabel(it.detail.bolero),
    value: it
  }));
  const selectedOption = value
    ? {
        label: value && getBoleroSelectLabel(value),
        value
      }
    : value;

  return (
    <div className="lc-form-inner-row lc-form-input">
      <BaseSelect
        {...props}
        disabled={props.disabled}
        options={options}
        value={selectedOption}
        backspaceRemovesValue={false}
      />
    </div>
  );
};

export default BoleroSelect;
