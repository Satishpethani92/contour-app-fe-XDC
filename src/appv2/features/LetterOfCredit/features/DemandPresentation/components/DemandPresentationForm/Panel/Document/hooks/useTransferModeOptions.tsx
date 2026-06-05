import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { getOptionLabel } from 'src/appv2/components/Form';
import { versionSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useAppI18nContext } from 'src/appv2/i18n';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { Document as Doc, TransferMode } from 'src/types';
import {
  DemandPresentationBankAction,
  userActionSelector
} from '../../../../../redux';
import useIsTransferredOutsideContour from './useIsTransferredOutsideContour';

const documentTransferModeList = Object.values(TransferMode)
  .filter(value => value !== TransferMode.TRANSFER_MODE_OTHER)
  .map(value => ({ label: value, value }));

const useTransferModeOptions = (document: Doc) => {
  const t = useAppI18nContext();
  const userAction = useSelector(userActionSelector);
  const transferredOutsideOfContour = useIsTransferredOutsideContour(document);
  const lcVersion = useSelector(versionSelector);

  return useMemo(() => {
    const limitedList =
      transferredOutsideOfContour &&
      (userAction?.action === DemandPresentationBankAction.returnPresentation ||
        userAction?.action === DemandPresentationBankAction.forwardPresentation)
        ? documentTransferModeList.filter(
            ({ value }) => value !== TransferMode.TRANSFER_MODE_CONTOUR
          )
        : documentTransferModeList;
    let localizedList = limitedList.map(option => ({
      ...option,
      label: t(option.label)
    }));
    localizedList.sort((o1, o2) =>
      getOptionLabel(o1).localeCompare(getOptionLabel(o2))
    );
    localizedList.push({
      label: t(TransferMode.TRANSFER_MODE_OTHER),
      value: TransferMode.TRANSFER_MODE_OTHER
    });

    localizedList = localizedList.filter(item => {
      if (isVersionCompatible(Feature.DPTransferModeTradeGo, lcVersion)) {
        if (item.value === TransferMode.TRANSFER_MODE_TRADELENS) {
          return false;
        }
      } else {
        if (item.value === TransferMode.TRANSFER_MODE_TRADEGO) {
          return false;
        }
      }

      return true;
    });

    return localizedList;
  }, [transferredOutsideOfContour, t, userAction, lcVersion]);
};

export default useTransferModeOptions;
