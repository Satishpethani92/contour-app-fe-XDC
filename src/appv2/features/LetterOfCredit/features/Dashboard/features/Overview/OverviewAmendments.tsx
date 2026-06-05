import React, { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { generatePath, useHistory } from 'react-router-dom';
import useQuery from 'src/appv2/hooks/useQuery';
import { locEntityIdSelector } from 'src/appv2/features/LetterOfCredit/redux';
import {
  amendmentsUISelector,
  OverviewTableUI,
  originalUISelector
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import { routes as dcRoutes } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/routes';
import { useAppI18nContext } from './i18n';
import {
  OverviewTableCellDate,
  OverviewTableCellName,
  OverviewTableCellStatus
} from './OverviewTableCell';
import OverviewTable from './OverviewTable';

const OverviewAmendments = () => {
  const locEntityId = useSelector(locEntityIdSelector);
  const original = useSelector(originalUISelector);
  const amendments = useSelector(amendmentsUISelector);
  const mt = useAppI18nContext();
  const history = useHistory();
  const [typeQuery] = useQuery('type');

  const list = useMemo(() => {
    const allItems = amendments.map(amendment => {
      /*
        numberOfAmendment = accepted Amendment by Beneficiary for 9.0.0 onwards
        index             = sequence number based on proposal date
      */
      const currentIndex = amendment.numberOfAmendment ?? amendment.index;

      return {
        ...amendment,
        name: amendment.issued
          ? mt('latest.dcVersion', { count: currentIndex })
          : mt('amendment', { count: currentIndex })
      };
    });

    if (original) {
      allItems.push({
        ...original,
        name: original.issued
          ? mt('latest.dcVersion', { count: 0 })
          : mt('documentaryCreditApplication')
      });
    }

    return allItems;
  }, [amendments, mt, original]);

  const onClick = useCallback(
    (data: OverviewTableUI) => {
      const route = data.isOriginal
        ? dcRoutes.DocumentCreditView
        : dcRoutes.DocumentCreditAmendView;
      history.push({
        pathname: generatePath(route, {
          id: locEntityId,
          linearId: data.id
        }),
        search: `?type=${typeQuery}`
      });
    },
    [history, locEntityId, typeQuery]
  );

  return (
    <OverviewTable
      columns={[
        {
          label: mt('version'),
          format: data => (
            <OverviewTableCellName data={data} onClick={onClick} />
          )
        },
        {
          label: mt('statusHeader'),
          format: data => <OverviewTableCellStatus data={data} />
        },
        {
          label: mt('lastUpdated'),
          format: data => <OverviewTableCellDate data={data} />
        }
      ]}
      list={list}
    />
  );
};

export default OverviewAmendments;
