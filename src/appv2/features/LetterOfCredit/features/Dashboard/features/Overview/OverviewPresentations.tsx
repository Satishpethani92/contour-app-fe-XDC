import React from 'react';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, generatePath } from 'react-router-dom';
import { DraftStatus } from 'src/types';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import useQuery from 'src/appv2/hooks/useQuery';
import {
  locEntityIdSelector,
  savedPresentationDraftUISelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { routes as dpRoutes } from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/routes';
import {
  presentationsUISelector,
  OverviewTableUI
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import {
  OverviewTableCellAmount,
  OverviewTableCellDate,
  OverviewTableCellName,
  OverviewTableCellStatus
} from './OverviewTableCell';
import OverviewTable, {
  OverviewTableList,
  ExternalTableColumn
} from './OverviewTable';
import { useAppI18nContext } from './i18n';

const OverviewPresentations = () => {
  const locEntityId = useSelector(locEntityIdSelector);
  const presentationWip = useSelector(savedPresentationDraftUISelector);
  const presentations = useSelector(presentationsUISelector);
  const mt = useAppI18nContext();
  const history = useHistory();
  const [typeQuery] = useQuery('type');

  const presentationsData = useMemo(
    () =>
      presentations.map(presentation => ({
        ...presentation,
        name: mt('presentationSequence', {
          sequence: presentation.index
        }),
        ...(!presentation.drafting && {
          subname: mt('presentationOnDateTime', {
            datetime: formatDateTime(
              presentation.presentedTime,
              DateTimeFormat.LongDateShortTimeWithGMT
            )
          })
        })
      })),
    [mt, presentations]
  );

  const list: OverviewTableList[] = useMemo(() => {
    if (presentationWip?.hasAction) {
      return [
        {
          ...presentationWip,
          name: mt('presentationSavedDraft')
        },
        ...presentationsData
      ];
    }
    return presentationsData;
  }, [mt, presentationWip, presentationsData]);

  const onClick = useCallback(
    (data: OverviewTableUI) => {
      const pid = data.id ?? '';
      const isPresentationSavedInternalDraft =
        !pid && data.draftStatus === DraftStatus.EDIT;

      const pathname = isPresentationSavedInternalDraft
        ? generatePath(dpRoutes.Create, { id: locEntityId })
        : generatePath(dpRoutes.View, {
            id: locEntityId,
            dpid: pid
          });

      locEntityId &&
        history.push(
          {
            pathname,
            search: `?type=${typeQuery}`
          },
          { refresh: false }
        );
    },
    [history, locEntityId, typeQuery]
  );

  const columns: ExternalTableColumn[] = useMemo(
    () => [
      {
        label: mt('presentation'),
        format: data => <OverviewTableCellName data={data} onClick={onClick} />
      },
      {
        label: mt('statusHeader'),
        format: data => <OverviewTableCellStatus data={data} isPresentation />
      },
      {
        label: mt('lastUpdated'),
        format: data => <OverviewTableCellDate data={data} />
      },
      {
        label: mt('drawingAmount'),
        format: data => <OverviewTableCellAmount data={data} />
      }
    ],
    [mt, onClick]
  );

  return <OverviewTable columns={columns} list={list} />;
};

export default OverviewPresentations;
