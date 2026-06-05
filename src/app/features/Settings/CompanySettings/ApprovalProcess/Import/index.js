import React from 'react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useHistory, useParams } from 'react-router-dom';
import {
  CreateButton,
  StyledEmptyListPlaceholder,
  Wrapper
} from '../../components/Elements';
import {
  FunctionHeader,
  ListHeader,
  ListRow,
  Section,
  StyledGridColumn,
  StyledGridColumnPage,
  StyledGridRow,
  StyledSearchInput
} from '../../../components/Elements';
import { HeaderMd, TextSm } from 'src/app/ui/components/styled/Texts';
import { useEffect } from 'react';
import { CURRENCIES } from 'src/app/services';
import { PRODUCT } from 'src/appv2/constant/Product';
import SVG from 'react-inlinesvg';
import { get } from 'lodash';
import { APPROVAL_PROCESS_STATUS_TAB_OPTIONS, STATUS } from '../../constants';
import { CompanySettingsTab } from '../../../components/Elements';
import { canUserExecuteApprovalDraft } from 'src/appv2/utils/api/utils';
import { ReloadPanel } from 'src/app/ui/components/common/ErrorPanels';
import { fetchApList, fetchUnassignedRange } from '../redux/thunks';
import { useDispatch, useSelector } from 'react-redux';
import { Col } from 'Layouts';
import Spinner from 'Components/Common/Spinner';
import {
  ITEMS_PER_PAGE,
  CUURRENT_PAGE,
  calculateTotalApprovals,
  getStatus
} from '../utils';

const ApprovalProcessImportDC = () => {
  const { t } = useTranslation();
  const history = useHistory();
  const dispatch = useDispatch();
  const { status } = useParams();
  const options = APPROVAL_PROCESS_STATUS_TAB_OPTIONS;
  const [focusingStatus, setFocusingStatus] = useState(status);
  const [isAssignedRangeButtonClicked, setAssignedRangeButton] =
    useState(false);
  const [currency, setCurrency] = useState('USD');
  const [isUnAssignedRangeButtonClicked, setUnAssignedRangeButton] =
    useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [currentPage, setCurrentPage] = useState(CUURRENT_PAGE);
  const pendingApListState = useSelector(
    state => state.apList.pendingApListState
  );
  const ApList = useSelector(state => state.apList.ApList);
  const defaultApList = useSelector(state => state.apList.defaultApList);
  const unassignedRange = useSelector(state => state.apList.unassignedRange);
  const isLoading = useSelector(state => state.apList.isLoading);
  const error = useSelector(state => state.apList.error);
  const currentUser = useSelector(state => state.user.currentUser);

  const [currentPageUnassigned, setCurrentPageUnassigned] =
    useState(CUURRENT_PAGE);
  const handlePrevClick = () => {
    setCurrentPage(prevPage => Math.max(prevPage - 1, 1));
  };
  const onCurrencyChange = event => {
    setCurrency(event.target.value);
  };
  const handleNextClick = () => {
    const list =
      focusingStatus === STATUS.pending ? pendingApListState : ApList;
    setCurrentPage(prevPage =>
      prevPage * ITEMS_PER_PAGE < list.length ? prevPage + 1 : prevPage
    );
  };
  const handleNextClickUnAssignedTable = () => {
    setCurrentPageUnassigned(prevPage =>
      prevPage * ITEMS_PER_PAGE < unassignedRange.length
        ? prevPage + 1
        : prevPage
    );
  };
  const handlePrevClickUnAssignedTable = () => {
    setCurrentPageUnassigned(prevPage => Math.max(prevPage - 1, 1));
  };
  const handleFocusedState = useCallback(
    list => {
      const hasPendingApprovalProcess = list.length > 0;

      const nextFocusingState = hasPendingApprovalProcess
        ? STATUS.pending
        : STATUS.published;
      setFocusingStatus(nextFocusingState);
      history.push(
        `/ui/company/approval-process/ImportDc?status=${nextFocusingState}`
      );
    },
    [history]
  );
  const fetchApListCallback = useCallback(async () => {
    const productAccessType = PRODUCT.DC_IMPORT;
    dispatch(fetchApList({ t, productAccessType, currency }));
    dispatch(fetchUnassignedRange({ t, productAccessType, currency }));
  }, [t, currency, dispatch]);

  useEffect(() => {
    handleFocusedState(pendingApListState);
    setCurrentPage(CUURRENT_PAGE);
  }, [pendingApListState, handleFocusedState]);

  useEffect(() => {
    fetchApListCallback();
  }, [history, currency, fetchApListCallback]);

  const onReload = () => {
    fetchApListCallback();
  };

  const renderUnAssignedRange = () => {
    const startIndex = (currentPageUnassigned - 1) * ITEMS_PER_PAGE;
    const currentItemsUnassigned = unassignedRange.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
    if (defaultApList.length === 0) {
      return (
        <>
          <div className={`has-padding`} style={{ textAlign: 'center' }}>
            <div className="mx-auto my-auto">
              {t(
                'features.Settings.CompanySettings.button.ApprovalProcess.Default.Empty'
              )}
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          <ListHeader>
            <StyledGridColumn lg={3} horizontalGutter={64}>
              {t('features.UserManagement.label.ApprovalProcess')}
            </StyledGridColumn>
            <StyledGridColumn lg={4.5}>
              {t(
                'features.Settings.AccountSettings.CompanyProfile.label.DCPriceRange'
              )}
            </StyledGridColumn>
            <StyledGridColumn lg={1.5}>
              {t(
                'features.UserManagement.UserRole.UserRoleList.label.numberOfUsers'
              )}
            </StyledGridColumn>
            <StyledGridColumn lg={2}>
              {t('common.label.status')}
            </StyledGridColumn>
            <StyledGridColumnPage lg={1}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  height: '100%',
                  marginRight: '-60px',
                  alignItems: 'center'
                }}
              >
                {renderPaginationUnassignedRange(
                  handlePrevClickUnAssignedTable,
                  handleNextClickUnAssignedTable
                )}
              </div>
            </StyledGridColumnPage>
          </ListHeader>
          {currentItemsUnassigned.map((role, index) => {
            return (
              <ListRow
                key={index}
                onClick={navigateToApprovalProcessDetail(defaultApList[0])}
              >
                <StyledGridRow className="">
                  <StyledGridColumn lg={3} className="">
                    {t(
                      'features.Settings.CompanySettings.button.ApprovalProcess.Default'
                    )}
                  </StyledGridColumn>
                  <StyledGridColumn lg={4.5} className="">
                    {<span className="margin-right-10">{role.minAmount}</span>}
                    to
                    {
                      <span className="margin-left-10">
                        {Number(role.maxAmount)}
                      </span>
                    }
                  </StyledGridColumn>
                  <StyledGridColumn lg={1.5} className="">
                    {3 +
                      ' ' +
                      t('features.Settings.CompanySettings.button.users')}
                  </StyledGridColumn>
                  <StyledGridColumn lg={2}>{getStatus('', t)}</StyledGridColumn>
                  <StyledGridColumn lg={1}></StyledGridColumn>
                </StyledGridRow>
              </ListRow>
            );
          })}
        </>
      );
    }
  };
  const getLengthOfList = () => {
    switch (focusingStatus) {
      case STATUS.pending:
        return pendingApListState.length;
      case STATUS.published:
        return ApList.length;
      default:
        break;
    }
  };
  const renderPaginationAssignedRange = (prevClick, nextClick) => {
    let totalLength = getLengthOfList();
    let totalPages = Math.ceil(totalLength / ITEMS_PER_PAGE);
    const startIndex = ITEMS_PER_PAGE * (currentPage - 1);
    return (
      <div
        style={{
          display: 'flex',
          gap: '1rem'
        }}
        className=""
      >
        {
          <label className="" style={{ width: '100%', textAlign: 'center' }}>
            {1 +
              +startIndex +
              ' - ' +
              (totalLength - startIndex > ITEMS_PER_PAGE
                ? currentPage * ITEMS_PER_PAGE.toString()
                : totalLength.toString()) +
              ' of ' +
              totalLength.toString()}
          </label>
        }
        <div style={{ display: 'flex', gap: '5px' }}>
          <a href="#" onClick={prevClick}>
            <span
              style={{
                color: currentPage === 1 ? 'black' : 'blue',
                pointerEvents: currentPage === 1 ? 'none' : 'auto'
              }}
            >
              <SVG
                src="/assets/svgs/chevron-left.svg"
                style={{
                  width: '12px',
                  height: '8px',
                  visibility: 'visible'
                }}
              />
            </span>
          </a>
          <a href="#" onClick={nextClick}>
            <span
              style={{
                color:
                  totalPages <= 1 || currentPage === totalPages
                    ? 'black'
                    : 'blue',
                pointerEvents: currentPage === totalPages ? 'none' : 'auto'
              }}
            >
              <SVG
                src="/assets/svgs/chevron-right.svg"
                style={{
                  width: '12px',
                  height: '8px',
                  visibility: 'visible'
                }}
              />
            </span>
          </a>
        </div>
      </div>
    );
  };

  const renderPaginationUnassignedRange = (prevClick, nextClick) => {
    const startIndex = ITEMS_PER_PAGE * (currentPageUnassigned - 1);
    const totalLength = unassignedRange.length;
    let totalPages = Math.ceil(totalLength / ITEMS_PER_PAGE);
    return (
      <div
        style={{
          display: 'flex',
          gap: '1rem'
        }}
        className=""
      >
        {
          <label className="" style={{ width: '100%', textAlign: 'center' }}>
            {1 +
              +startIndex +
              ' - ' +
              (totalLength - startIndex > ITEMS_PER_PAGE
                ? currentPageUnassigned * ITEMS_PER_PAGE.toString()
                : totalLength.toString()) +
              ' of ' +
              totalLength.toString()}
          </label>
        }
        <div style={{ display: 'flex', gap: '5px' }}>
          <a href="#" onClick={prevClick}>
            <span
              style={{
                color: currentPageUnassigned === 1 ? 'black' : 'blue',
                pointerEvents: currentPageUnassigned === 1 ? 'none' : 'auto'
              }}
            >
              <SVG
                src="/assets/svgs/chevron-left.svg"
                style={{
                  width: '12px',
                  height: '8px',
                  visibility: 'visible'
                }}
              />
            </span>
          </a>
          <a href="#" onClick={nextClick}>
            <span
              style={{
                color:
                  totalPages <= 1 || currentPageUnassigned === totalPages
                    ? 'black'
                    : 'blue',
                pointerEvents:
                  currentPageUnassigned === totalPages ? 'none' : 'auto'
              }}
            >
              <SVG
                src="/assets/svgs/chevron-right.svg"
                style={{
                  width: '12px',
                  height: '8px',
                  visibility: 'visible'
                }}
              />
            </span>
          </a>
        </div>
      </div>
    );
  };

  const filterSearch = list => {
    if (!searchValue) {
      return list;
    }
    return list.filter(item =>
      item?.approvalProcessName?.includes(searchValue)
    );
  };
  const renderTable = () => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const approvalProcessListFiltered = filterSearch(ApList);
    const pendingAPListFiltered = filterSearch(pendingApListState);
    let currentItems;
    switch (focusingStatus) {
      case STATUS.pending:
        currentItems = pendingAPListFiltered.slice(
          startIndex,
          startIndex + ITEMS_PER_PAGE
        );
        break;
      case STATUS.published:
        currentItems = approvalProcessListFiltered.slice(
          startIndex,
          startIndex + ITEMS_PER_PAGE
        );
        break;
      default:
        currentItems = [];
        break;
    }
    return (
      <>
        <ListHeader>
          <StyledGridColumn lg={3} horizontalGutter={64}>
            {t('features.UserManagement.label.ApprovalProcess')}
          </StyledGridColumn>
          <StyledGridColumn lg={4}>
            {t(
              'features.Settings.AccountSettings.CompanyProfile.label.DCPriceRange'
            )}
          </StyledGridColumn>
          <StyledGridColumn lg={1.5}>
            {t(
              'features.UserManagement.UserRole.UserRoleList.label.numberOfUsers'
            )}
          </StyledGridColumn>
          <StyledGridColumn lg={2.5}>
            {t('common.label.status')}
          </StyledGridColumn>
          <StyledGridColumnPage lg={1}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                height: '100%',
                marginRight: '-60px',
                alignItems: 'center'
              }}
            >
              {renderPaginationAssignedRange(handlePrevClick, handleNextClick)}
            </div>
          </StyledGridColumnPage>
        </ListHeader>
        {currentItems.map((item, index) => {
          const canExecute = canUserExecuteApprovalDraft(
            get(currentUser, 'scopedId'),
            get(item, 'action')
          );
          return (
            <ListRow
              key={index}
              onClick={navigateToApprovalProcessDetail(item)}
            >
              <StyledGridRow shouldHighlight={canExecute}>
                <StyledGridColumn lg={3}>
                  {item.approvalProcessName}
                </StyledGridColumn>
                <StyledGridColumn lg={4}>
                  <span className="margin-right-10">{item.minAmount}</span>
                  to
                  <span className="margin-left-10">{item.maxAmount}</span>
                </StyledGridColumn>
                <StyledGridColumn lg={1.5}>
                  {calculateTotalApprovals(item.steps).toString() +
                    ' ' +
                    t('features.Settings.CompanySettings.button.users')}
                </StyledGridColumn>
                <StyledGridColumn lg={2.5}>
                  {getStatus(item.status, t)}
                </StyledGridColumn>
                <StyledGridColumn lg={1}></StyledGridColumn>
              </StyledGridRow>
            </ListRow>
          );
        })}
      </>
    );
  };

  const navigateToCreateApprovalProcessPage = () => {
    history.push('/ui/company/approval-process/create?type=ImportDc');
  };

  const navigateToApprovalProcessDetail = approvalProcess => event => {
    history.push(
      `/ui/company/approval-process/view/${approvalProcess.approvalProcessId}`
    );
  };

  const handleTabStatusChange = status => {
    setCurrentPage(CUURRENT_PAGE);
    setFocusingStatus(status);
    history.push(`/ui/company/approval-process/ImportDc?status=${status}`);
  };
  if (isLoading) {
    return (
      <Col className="has-padding">
        <Spinner />
      </Col>
    );
  } else if (error !== null) {
    return <ReloadPanel errorMessage={error} onClick={onReload} />;
  } else {
    return (
      <>
        <Wrapper>
          <Section style={{ paddingBottom: '10px' }}>
            <HeaderMd>
              {t('features.Settings.CompanySettings.button.ImportDC')}
            </HeaderMd>
          </Section>
          <>
            <div style={{ display: 'flex' }}>
              <FunctionHeader
                style={{ width: 'fit-content', marginLeft: 'auto' }}
              >
                {Array.isArray(options) &&
                  options.length > 0 &&
                  options.map(option => {
                    return (
                      <CompanySettingsTab
                        key={option.value}
                        onClick={() => handleTabStatusChange(option.value)}
                        isSelected={focusingStatus === option.value}
                      >
                        {t(option.label)}
                      </CompanySettingsTab>
                    );
                  })}
              </FunctionHeader>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignContent: 'center',
                  paddingRight: '36px',
                  marginLeft: 'auto'
                }}
              >
                <label
                  className="lc-form-label"
                  style={{
                    textAlign: 'end',
                    marginTop: '0px',
                    width: '100%',
                    paddingRight: '40px',
                    height: 'fit-content'
                  }}
                >
                  {t('common.LcForm.label.selectedCurrency')}
                </label>
                <select
                  style={{
                    alignSelf: 'start',
                    padding: '5px 5px',
                    border: 'solid 1px #eeeeee',
                    borderRadius: '4px'
                  }}
                  disabled={false}
                  value={currency}
                  onChange={onCurrencyChange}
                >
                  {CURRENCIES.map(type => (
                    <option key={type} style={{}} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <FunctionHeader style={{ marginTop: '-8px' }}>
              <StyledSearchInput
                placeholder={t(
                  'features.Settings.CompanySettings.button.Search'
                )}
                onChange={setSearchValue}
                value={searchValue || ''}
                onSubmit={e => e.preventDefault()}
              />
              {
                <CreateButton
                  icon="/assets/svgs/group-add-24-px.svg"
                  label={t('features.Settings.CompanySettings.button.Add')}
                  onClick={navigateToCreateApprovalProcessPage}
                />
              }
            </FunctionHeader>
          </>
          <div
            style={{
              height:
                ApList.length == 0
                  ? 'auto'
                  : isAssignedRangeButtonClicked == false
                  ? 'auto'
                  : '40vh'
            }}
            className=""
          >
            {focusingStatus === STATUS.published && (
              <Section style={{ paddingBottom: '10px', paddingTop: '10px' }}>
                <div
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center',
                    width: 'fit-content',
                    padding: '0 0 2px 0',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    setAssignedRangeButton(!isAssignedRangeButtonClicked);
                    if (isUnAssignedRangeButtonClicked)
                      setUnAssignedRangeButton(false);
                  }}
                >
                  <TextSm className="">
                    {t(
                      'features.Settings.CompanySettings.button.AssignedRange'
                    )}
                  </TextSm>
                  {isAssignedRangeButtonClicked ? (
                    <SVG
                      src="/assets/svgs/chevron-down.svg"
                      style={{
                        width: '12px',
                        height: '8px',
                        visibility: 'visible'
                      }}
                    />
                  ) : (
                    <SVG
                      src="/assets/svgs/chevron-right.svg"
                      style={{
                        width: '12px',
                        height: '8px',
                        visibility: 'visible'
                      }}
                    />
                  )}
                </div>
              </Section>
            )}
            {Array.isArray(ApList) &&
              focusingStatus === STATUS.published &&
              (ApList.length === 0
                ? isAssignedRangeButtonClicked && (
                    <StyledEmptyListPlaceholder
                      className={'.main-global-admin-AP'}
                    />
                  )
                : isAssignedRangeButtonClicked && renderTable())}
            {focusingStatus === STATUS.pending &&
              (pendingApListState.length === 0 ? (
                <StyledEmptyListPlaceholder
                  className={'.main-global-admin-AP'}
                />
              ) : (
                renderTable()
              ))}
          </div>
          <>
            {focusingStatus === STATUS.published && (
              <Section style={{ paddingBottom: '10px', paddingTop: '10px' }}>
                <div
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center',
                    width: 'fit-content',
                    padding: '0 0 2px 0',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    setUnAssignedRangeButton(!isUnAssignedRangeButtonClicked);
                    if (isAssignedRangeButtonClicked)
                      setAssignedRangeButton(false);
                  }}
                >
                  <TextSm className="">
                    {t(
                      'features.Settings.CompanySettings.button.UnassignedRange'
                    )}
                  </TextSm>
                  {isUnAssignedRangeButtonClicked ? (
                    <SVG
                      src="/assets/svgs/chevron-down.svg"
                      style={{
                        width: '12px',
                        height: '8px',
                        visibility: 'visible'
                      }}
                    />
                  ) : (
                    <SVG
                      src="/assets/svgs/chevron-right.svg"
                      style={{
                        width: '12px',
                        height: '8px',
                        visibility: 'visible'
                      }}
                    />
                  )}
                </div>
              </Section>
            )}
            {focusingStatus === STATUS.published && (
              <div style={{ height: '20vh' }} className="">
                {Array.isArray(unassignedRange) &&
                unassignedRange.length === 0 ? (
                  <StyledEmptyListPlaceholder
                    className={'.main-global-admin-AP'}
                  />
                ) : (
                  isUnAssignedRangeButtonClicked && renderUnAssignedRange()
                )}
              </div>
            )}
          </>
          <Section></Section>
        </Wrapper>
      </>
    );
  }
};

export default ApprovalProcessImportDC;
