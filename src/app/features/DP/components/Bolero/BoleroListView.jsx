import { get } from 'lodash';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import Card from '../../../../components/Common/Card';
import LoaderWithError from '../../../../components/Common/LoaderWithError';
import { BOLERO_DRAFT_FLOW_LIST } from '../../../../constant/Bolero';
import withDCAccessCheck from '../../../../hocs/withDCAccessCheck';
import { usePromise } from '../../../../hooks/usePromise';
import { Col } from '../../../../layouts';
import { BOLPipe } from '../../../../pipes';
import { httpService } from '../../../../services';

import BoleroTable from './BoleroTable';

const BoleroListView = () => {
  const { t } = useTranslation();
  const [{ isLoading, error, data = [] }] = usePromise(fetchAllActiveBolero());
  const [filterString, setFilterString] = useState('');

  return (
    <Col className="has-padding-large">
      <LoaderWithError isLoading={isLoading} error={error}>
        <StyledCard>
          <Header className="is-flex is-flex-align-item-center">
            <SVG src="/assets/svgs/search.svg" />
            <input
              type="text"
              placeholder={t('common.placeholder.searchWithType', {
                type: t('common.label.boleroEBL')
              })}
              className="is-flex-1"
              onChange={e => setFilterString(e.target.value)}
              value={filterString}
            />
          </Header>

          <BoleroTable list={data.filter(filterBoleroByString(filterString))} />
        </StyledCard>
      </LoaderWithError>
    </Col>
  );
};

export default withDCAccessCheck()(BoleroListView);

const filterBoleroByString =
  (string = '') =>
  item => {
    const getByPath = path => {
      const value = get(item, path, '');
      return value === null ? '' : value.toLowerCase();
    };
    const searchString = string.toLowerCase();

    return (
      getByPath('detail.generalID').indexOf(searchString) > -1 ||
      getByPath('appLinId').indexOf(searchString) > -1 ||
      getByPath('detail.holderRID').indexOf(searchString) > -1 ||
      getByPath('detail.toOrderRID').indexOf(searchString) > -1 ||
      getByPath('detail.bblStatus').indexOf(searchString) > -1
    );
  };

const fetchAllActiveBolero = () => async () => {
  const [ownedBoleroList, bolList] = await Promise.all([
    httpService.getAllBolero(),
    httpService.getAllBolWithDraft()
  ]);

  const boleroDraftMap = new Map(
    bolList
      .filter(bol =>
        BOLERO_DRAFT_FLOW_LIST.includes(get(bol, 'drafts[0].action.flow'))
      )
      .map(bol => {
        if (
          get(bol, 'drafts[0].action.args.bblDocId.originatorRID') &&
          get(bol, 'drafts[0].action.args.bblDocId.generalDocID')
        ) {
          return [
            `${bol.drafts[0].action.args.bblDocId.originatorRID.toLowerCase()}_${bol.drafts[0].action.args.bblDocId.generalDocID.toLowerCase()}`,
            bol.drafts[0]
          ];
        } else if (
          get(bol, '_data.boleroProps.docId.originatorRID') &&
          get(bol, '_data.boleroProps.docId.generalDocID')
        ) {
          return [
            `${bol._data.boleroProps.docId.originatorRID.toLowerCase()}_${bol._data.boleroProps.docId.generalDocID.toLowerCase()}`,
            bol.drafts[0]
          ];
        }
      })
  );

  const ownBoleroFormDataList = ownedBoleroList.map(bolero => {
    const draft =
      boleroDraftMap.get(
        `${bolero.documentOriginRID.toLowerCase()}_${bolero.generalID.toLowerCase()}`
      ) || {};
    return {
      ...BOLPipe.mapBoleroDetailToBoleroFormData(bolero, [], {
        draftAction: draft.action
      }),
      bolLinearId: get(draft, '_data.linearId.id')
    };
  });
  const attachedBoleroFormDataList = bolList
    .filter(bol => bol._data && bol._data.boleroProps)
    .map(bol => {
      const draft =
        boleroDraftMap.get(
          `${bol._data.boleroProps.docId.originatorRID.toLowerCase()}_${bol._data.boleroProps.docId.generalDocID.toLowerCase()}`
        ) || {};
      return {
        ...BOLPipe.mapBoleroPropsToBoleroFormData(bol._data.boleroProps, [], {
          draftAction: draft.action
        }),
        appLinId: bol._data.appLinId && bol._data.appLinId.id,
        bolLinearId: get(
          draft,
          '_data.linearId.id',
          get(bol, '_data.linearId.id')
        )
      };
    });

  const boleroFormDataMap = new Map(
    ownBoleroFormDataList
      .concat(attachedBoleroFormDataList)
      .map(it => [`${it.detail.documentOriginRID}_${it.detail.generalID}`, it])
  );

  return [...boleroFormDataMap.values()];
};

const StyledCard = styled(Card)`
  padding-bottom: 32px;
`;

const Header = styled.div`
  padding: 24px;

  input {
    border: none;
    width: 100%;

    &:focus {
      outline: none !important;
      box-shadow: none !important;
      border: none !important;
    }
  }

  svg {
    color: #afafaf;
    margin-right: 8px;
  }
`;
