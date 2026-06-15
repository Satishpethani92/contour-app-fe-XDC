import React from 'react';
import { Box, BreadCrumb, Grid } from '@contour/ui-templates/components';
import ChatWindow from './ChatWindow';
import ThreadsList from './ThreadsList';
import MessagesModule, {
  allThreadsSelector,
  IDENTIFIER,
  isChatWindowLoadingSelector
} from './redux';
import { translations, AppI18nProvider } from './i18n';
import { DynamicModuleLoader } from 'redux-dynamic-modules';
import { fetchAllTypesOfMessages } from './redux';
import { useEffect, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import { OneLoader } from '@contour/ui-templates';
import { useSelector } from 'react-redux';
import ComposeModal from './ComposeModal';
import { dashboardBreadcrumsSelector } from '../../redux';
import { useNavigationalBreadcrumbs } from '../../hooks';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import { MessageTypeState, Product } from 'src/types';
import {
  locPartiesSelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux/selector';
import { isVersionCompatible } from 'src/appv2/utils/version/utils';
import { Feature } from 'src/appv2/utils/version/config';
import { currentIdentitySelector } from 'src/appv2/modules/identity';

const Messages = () => {
  const [dispatch, pending] = useAppDispatch();
  const isChatWindowLoading = useSelector(isChatWindowLoadingSelector);
  const combinedThreads = useSelector(allThreadsSelector);
  const dcType = useDcListType();
  const contractVersion = useSelector(versionSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const locParties = useSelector(locPartiesSelector);

  const filteredThreads = useMemo(() => {
    if (isVersionCompatible(Feature.UcpCancellation, contractVersion)) {
      const isIssuingBank = locParties?.issuer === currentIdentity?.party;
      return combinedThreads?.filter(item => {
        const isHiddenCancellationMessageOnExportType =
          item.messageType === MessageTypeState.LC_CANCELLATION_MESSAGE_STATE &&
          dcType === Product.DC_EXPORT &&
          isIssuingBank;
        return !isHiddenCancellationMessageOnExportType;
      });
    } else {
      return combinedThreads;
    }
  }, [combinedThreads, dcType, contractVersion, currentIdentity, locParties]);

  useEffect(() => {
    dispatch(fetchAllTypesOfMessages());
  }, [dispatch]);

  const breadcrumbs = useNavigationalBreadcrumbs(
    useSelector(dashboardBreadcrumsSelector)
  );

  return (
    <OneLoader loading={pending} full>
      <Box direction="row" height="100%">
        <Box
          basis="1/3"
          width={{ min: '392px' }}
          background="smokeGrey"
          overflow="auto"
        >
          <Grid align="center" rows={['auto', 'max-content']}>
            <Box
              pad="large"
              flex
              direction="column"
              align="start"
              border="bottom"
            >
              <BreadCrumb list={breadcrumbs} />
              <ComposeModal />
            </Box>

            <ThreadsList threads={filteredThreads} />
          </Grid>
        </Box>
        <OneLoader loading={isChatWindowLoading} full>
          <Box
            background="white"
            basis="full"
            elevation="small"
            overflow="scroll"
          >
            <ChatWindow />
          </Box>
        </OneLoader>
      </Box>
    </OneLoader>
  );
};

export default () => (
  <DynamicModuleLoader modules={MessagesModule}>
    <AppI18nProvider namespace={IDENTIFIER} resources={translations}>
      <Messages />
    </AppI18nProvider>
  </DynamicModuleLoader>
);
