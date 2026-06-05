import { compose } from '@reduxjs/toolkit';
import React from 'react';
import { renderIntoContainer } from 'src/app/utils/react18RootManager';
import { withTranslation } from 'react-i18next';
import { formHeaderService, httpService } from 'Services';
import styled from 'styled-components';

import SearchInput from '../../../components/Common/SearchInput';
import withDCAccessCheck from '../../../hocs/withDCAccessCheck';
import withHeader from '../../../hocs/withHeader';
import { Wrapper } from '../ApplicantCreateDCMainPage/Elements';
import { EmptyRow } from '../ApplicantCreateDCMainPage/Elements';

import { CreateBlock, TemplateBlock } from './components/FileBlocks';
import LoadingSpinnerPage from './components/LoadingSpinnerPage';
import DeleteTemplateConfirmationModal from './components/Modals/DeleteTemplateConfirmationModal';

const StyledSearchInput = styled(SearchInput)`
  width: 400px;
  padding-left: 16px;
  border-radius: 8px;
  background-color: #f8f8f8;
  margin-bottom: 24px;
`;

export const Title = styled.div`
  font-size: 18px;
  font-weight: bold;
  color: #4a4a4a;
  padding-bottom: 24px;
`;

class TemplatesManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      templates: [],
      filterKeyword: '',
      isFiltering: false
    };
  }

  async componentDidMount() {
    formHeaderService.setTitle('', false);
    await this.fetchTemplates();
    this.setState({ isLoading: false });
  }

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

  fetchTemplates = async () => {
    const templates = await httpService.getTemplates();
    this.setState({ templates });
  };

  deleteTemplateCallback = async () => {
    await this.fetchTemplates();
  };

  onDeleteIconClick = id => e => {
    e.preventDefault();
    renderIntoContainer(
      <DeleteTemplateConfirmationModal
        templateId={id}
        deleteTemplateCallback={this.deleteTemplateCallback}
      />,
      document.getElementById('overlap')
    );
  };

  onCreateTemplateBlockClick = () => {
    this.props.history.push('/ui/requests/template/create');
  };

  render() {
    const { history, t } = this.props;
    const { isLoading, filterKeyword, isFiltering } = this.state;
    const filterKeywordRegExp = new RegExp(filterKeyword, 'i');

    const templates = isFiltering
      ? this.state.templates.filter(template =>
          filterKeywordRegExp.test(template.title)
        )
      : this.state.templates;

    if (isLoading) {
      return <LoadingSpinnerPage />;
    }

    return (
      <>
        <Wrapper>
          <Title>{t('features.DCApplication.label.manageTemplates')}</Title>
          <StyledSearchInput
            placeholder={t('common.placeholder.searchWithType', {
              type: t('common.label.templates').toLowerCase()
            })}
            onChange={this.onSearchInputChange}
            onSubmit={this.onSearchInputSubmit}
          />
          {isFiltering ? (
            <>
              {templates.length > 0 ? (
                templates.map((template, index) => (
                  <TemplateBlock
                    key={index}
                    template={template}
                    isEditable={true}
                    onDeleteIconClick={this.onDeleteIconClick(template.id)}
                    history={history}
                  />
                ))
              ) : (
                <EmptyRow>{t('common.text.noRecordsFound')}</EmptyRow>
              )}
            </>
          ) : (
            <>
              <CreateBlock
                to={'/ui/requests/template/create'}
                label={t('features.DCApplication.label.createTemplate')}
              />
              {templates.length > 0 &&
                templates.map((template, index) => (
                  <TemplateBlock
                    key={index}
                    template={template}
                    isEditable={true}
                    onDeleteIconClick={this.onDeleteIconClick(template.id)}
                    history={history}
                  />
                ))}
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
)(TemplatesManagement);
