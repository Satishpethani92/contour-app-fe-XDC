import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { ESS_DOCS_TRANSFER_TYPE } from '../../../../../constant/EssDocs';
import { nameParser } from '../../../../../pipes';

const EssDocsTransferTypeView = ({ value }) => {
  const { t } = useTranslation();
  switch (value.type) {
    case ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT:
      return (
        <Text>
          {t(
            'features.DP.EssDocs.components.EssDocsTransferTypeView.label.blankEndorsement'
          )}
        </Text>
      );
    case ESS_DOCS_TRANSFER_TYPE.TO_ORDER:
      if (value.endorsee) {
        return (
          <Text>
            {t(
              'features.DP.EssDocs.components.EssDocsTransferTypeView.label.toOrderPartyAs',
              { value: nameParser.beautify(value.endorsee) }
            )}
          </Text>
        );
      } else {
        return (
          <Text>
            {t(
              'features.DP.EssDocs.components.EssDocsTransferTypeView.label.toOrder'
            )}
          </Text>
        );
      }
    case ESS_DOCS_TRANSFER_TYPE.CONSIGNED:
      return (
        <Text>
          {t(
            'features.DP.EssDocs.components.EssDocsTransferTypeView.label.consignedTo',
            { value: nameParser.beautify(value.endorsee) }
          )}
        </Text>
      );
    case ESS_DOCS_TRANSFER_TYPE.RETURNED:
      return (
        <Text>
          {t(
            'features.DP.EssDocs.components.EssDocsTransferTypeView.label.returned'
          )}
        </Text>
      );
    default:
      return (
        <Text>
          {t(
            'features.DP.EssDocs.components.EssDocsTransferTypeView.label.null'
          )}
        </Text>
      );
  }
};

const Text = styled.div`
  font-size: 14px;
  line-height: 1.43;
`;

export default EssDocsTransferTypeView;
