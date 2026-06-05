import React from 'react';
import { useTranslation } from 'react-i18next';

import Input from '../../../../../components/Form/common/Input';
import { BOLERO_TRANSFER_TYPE } from '../../../../../constant/Bolero';
import BoleroUtils from '../boleroUtils';

const BoleroTransferType = props => {
  const { t } = useTranslation();
  const { value = {} } = props;
  let displayValue = '';
  switch (value.type) {
    case BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT:
    case BOLERO_TRANSFER_TYPE.CONSIGNEE:
      displayValue = t(BoleroUtils.transferTypeToI18nKeyMap(value.type));
      break;
    case BOLERO_TRANSFER_TYPE.TO_ORDER:
      displayValue = t(BoleroUtils.transferTypeToI18nKeyMap(value.type), {
        toOrderParty: value.toOrderParty
      });
      break;
  }

  return <Input {...props} value={displayValue} />;
};

export default BoleroTransferType;
