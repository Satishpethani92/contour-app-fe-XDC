import { compose } from '@reduxjs/toolkit';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { formHeaderService, httpService } from 'Services';
import styled from 'styled-components';

import SearchInput from '../../../components/Common/SearchInput';
import withDCAccessCheck from '../../../hocs/withDCAccessCheck';
import withHeader from '../../../hocs/withHeader';
import {
  BLOCK_WIDTH,
  CreateBlock,
  TemplateBlock
} from '../Template/components/FileBlocks';
import LoadingSpinnerPage from '../Template/components/LoadingSpinnerPage';

import { EmptyRow } from './Elements';
import HorizontalList from './HorizontalList';
import RecentDCTable from './RecentDCTable';

const Wrapper = styled.div`
  margin: 0 16px 32px;
  padding: 24px;
  border-radius: 9px;
  box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
`;

const ListHeader = styled.div`
  display: flex;
  justify-content: space-between;
`;

const StyledSearchInput = styled(SearchInput)`
  flex-basis: 400px;
  padding-left: 16px;
  border-radius: 8px;
  background-color: #f8f8f8;
`;

const TitleWrapper = styled.div`
  padding: 24px 16px;
  font-weight: bold;
  position: relative;
`;

const TemplateToggle = styled.button`
  font-size: 14px;
  position: absolute;
  right: 0;
  color: ${props => props.theme.primary_color};
`;

const Title = styled.div`
  width: 172px;
  display: inline-block;
`;

class ApplicantCreateDCMainPage extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      isShowingMoreTemplates: false,
      templates: [],
      recentDCs: [],
      filterKeyword: '',
      isFiltering: false,
      horizontalListWidth: 0
    };
  }

  async componentDidMount() {
    formHeaderService.setTitle('', false);
    const recentDCResult = await httpService.getRecentDcs();
    const templates = await httpService.getTemplates();
    this.setState({
      isLoading: false,
      recentDCs: recentDCResult.content,
      templates
    });
  }

  toggleTemplatesDisplay = () => {
    this.setState({
      isShowingMoreTemplates: !this.state.isShowingMoreTemplates
    });
  };

  onSearchInputChange = value => {
    if (value === '') {
      this.setState({ filterKeyword: '', isFiltering: false });
    } else {
      this.setState({ filterKeyword: value });
    }
  };

  onSearchInputSubmit = e => {
    e.preventDefault();
    if (this.state.filterKeyword) {
      this.setState({ isFiltering: true });
    }
  };

  onHorizontalListWidthResize = width => {
    this.setState({ horizontalListWidth: width });
  };

  render() {
    const { history, t } = this.props;
    const {
      isShowingMoreTemplates,
      recentDCs,
      isLoading,
      isFiltering,
      filterKeyword,
      horizontalListWidth
    } = this.state;
    const filterKeywordRegExp = new RegExp(filterKeyword, 'i');

    const templates = isFiltering
      ? this.state.templates.filter(template =>
          filterKeywordRegExp.test(template.title)
        )
      : this.state.templates;
    const hasTemplates = Array.isArray(templates) && templates.length > 0;
    const templateSize = (templates.length + 1) * BLOCK_WIDTH;
    const shouldDisplayTemplateToggle = templateSize > horizontalListWidth;

    if (isLoading) {
      return <LoadingSpinnerPage />;
    }

    return (
      <>
        <Wrapper>
          <ListHeader>
            <StyledSearchInput
              placeholder={t('common.placeholder.searchWithType', {
                type: t('common.label.templates').toLowerCase()
              })}
              onChange={this.onSearchInputChange}
              onSubmit={this.onSearchInputSubmit}
            />
            {hasTemplates && (
              <Link
                className="vt-btn is-extra-small is-primary"
                to="/ui/requests/templates"
              >
                {t('features.DCApplication.label.manageTemplates')}
              </Link>
            )}
          </ListHeader>
          {isFiltering ? (
            hasTemplates ? (
              <>
                <TitleWrapper>
                  <Title>{t('common.label.templates')}</Title>
                </TitleWrapper>
                <HorizontalList
                  onWidthResize={this.onHorizontalListWidthResize}
                >
                  {templates.map((item, index) => (
                    <TemplateBlock
                      key={index}
                      template={item}
                      isEditable={false}
                      history={history}
                    />
                  ))}
                </HorizontalList>
              </>
            ) : (
              <EmptyRow>{t('common.text.noRecordsFound')}</EmptyRow>
            )
          ) : (
            <>
              <TitleWrapper>
                <Title>
                  {t(
                    'features.DCApplication.ApplicantCreateDCMainPage.header.blankDc'
                  )}
                </Title>
                <Title>{t('common.label.templates')}</Title>
                {shouldDisplayTemplateToggle && (
                  <TemplateToggle
                    onClick={this.toggleTemplatesDisplay}
                    className="is-primary"
                  >
                    {isShowingMoreTemplates
                      ? t(
                          'features.DCApplication.ApplicantCreateDCMainPage.label.lessTemplates'
                        )
                      : t(
                          'features.DCApplication.ApplicantCreateDCMainPage.label.moreTemplates'
                        )}
                  </TemplateToggle>
                )}
              </TitleWrapper>
              <HorizontalList
                isShowingMoreTemplates={isShowingMoreTemplates}
                onWidthResize={this.onHorizontalListWidthResize}
              >
                <CreateBlock
                  to={'/ui/requests/create/lc'}
                  applyPrimaryColor={true}
                />
                {hasTemplates ? (
                  templates.map((item, index) => (
                    <TemplateBlock
                      key={index}
                      template={item}
                      isEditable={false}
                      history={history}
                    />
                  ))
                ) : (
                  <CreateBlock
                    to={'/ui/requests/template/create'}
                    label={t('features.DCApplication.label.createTemplate')}
                  />
                )}
              </HorizontalList>
              <RecentDCTable recentDCs={recentDCs} />
            </>
          )}
        </Wrapper>
      </>
    );
  }
}

export default compose(
  withDCAccessCheck(),
  withHeader,
  withTranslation()
)(ApplicantCreateDCMainPage);
