import React, { useContext } from 'react';

import BaseSelect from '../../../../../components/Form/common/BaseSelect';

import { EssDocsFormContext } from './EssDocsForm';

const ESetSelect = props => {
  const { eSetList } = useContext(EssDocsFormContext);
  const { value } = props;

  const options = eSetList.map(it => ({
    label: it.props.parcelRef,
    value: {
      parcelId: it.props.parcelId,
      parcelRef: it.props.parcelRef
    }
  }));

  const selectedOption = {
    label: value.parcelRef,
    value
  };

  return (
    <div className="lc-form-inner-row lc-form-input">
      <BaseSelect {...props} options={options} value={selectedOption} />
    </div>
  );
};

export default ESetSelect;
