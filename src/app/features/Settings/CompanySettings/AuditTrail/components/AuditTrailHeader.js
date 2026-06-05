import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import modalService from '../../../../../services/modal.service';
import { format } from '../../../../../wrappers/datefns';
import {
  IconFilter,
  ListHeader,
  StyledSearchInput,
  Tag,
  TagContainer
} from '../Elements';

import AuditTrailExportDropDown from './AuditTrailExportDropDown';
import AuditTrailModal from './AuditTrailModal';

const AuditTrailHeader = ({ queryParams, searchTerm, onSearch }) => {
  const { t } = useTranslation();
  const [searchTermInput, setSearchTermInput] = useState(searchTerm);
  const tags = useMapQueryParamsToTag(queryParams);

  const searchByTerm = e => {
    e.preventDefault();
    onSearch(queryParams, searchTermInput);
  };

  const removeTag = tag => {
    const nextQueryParams = removeQueryParamsByTag(queryParams, tag);
    onSearch(nextQueryParams, searchTerm);
  };

  const openModal = async () => {
    const queryParamsInput = await modalService.launchModal(
      ({ resolve, closeModal }) => {
        const handleSubmit = form => {
          closeModal();
          resolve(form);
        };

        return (
          <AuditTrailModal
            queryParams={queryParams}
            onSubmit={handleSubmit}
            onCancel={closeModal}
          />
        );
      }
    );

    onSearch(queryParamsInput, searchTerm);
  };

  return (
    <>
      <ListHeader>
        <StyledSearchInput
          value={searchTermInput}
          onChange={setSearchTermInput}
          onSubmit={searchByTerm}
          placeholder={t(
            'features.UserManagement.AuditTrail.components.AuditTrailHeader.placeholder.search'
          )}
        />
        <IconFilter onClick={openModal}>
          <SVG src="/assets/svgs/filter.svg" />
        </IconFilter>
        <WrapExport>
          <AuditTrailExportDropDown queryParams={queryParams} />
        </WrapExport>
      </ListHeader>
      <TagContainer>
        {tags.length > 0 &&
          tags.map((tag, index) => (
            <Tag key={`tag_${index}`}>
              <span>{tag.label}</span>
              <SVG
                src="/assets/svgs/close.svg"
                onClick={() => removeTag(tag)}
              />
            </Tag>
          ))}
      </TagContainer>
    </>
  );
};

const useMapQueryParamsToTag = queryParams => {
  const { t } = useTranslation();

  let tag = [];
  if (queryParams.fromDate && queryParams.toDate) {
    const value = `${format(
      new Date(queryParams.fromDate),
      'yy/MM/dd'
    )} - ${format(new Date(queryParams.toDate), 'yy/MM/dd')}`;
    tag.push({
      key: 'dateRange',
      value,
      label: value
    });
  }

  if (queryParams.users.length > 0) {
    const newUser = queryParams.users.map(user => ({
      key: 'users',
      ...user
    }));
    tag = tag.concat(newUser);
  }

  if (queryParams.actions.length > 0) {
    const newActions = queryParams.actions.map(action => ({
      key: 'actions',
      ...action
    }));
    tag = tag.concat(newActions);
  }

  if (queryParams.success) {
    tag.push({
      key: 'success',
      value: queryParams.success,
      label: t(
        'features.UserManagement.AuditTrail.AuditTrailStatus.label.success'
      )
    });
  }

  if (queryParams.fail) {
    tag.push({
      key: 'fail',
      value: queryParams.fail,
      label: t(
        'features.UserManagement.AuditTrail.AuditTrailStatus.label.failed'
      )
    });
  }

  return tag;
};

const removeQueryParamsByTag = (queryParams, tag) => {
  switch (tag.key) {
    case 'dateRange':
      return { ...queryParams, fromDate: null, toDate: null };
    case 'success':
    case 'fail':
      return { ...queryParams, [tag.key]: false };
    case 'users':
    case 'actions':
      return {
        ...queryParams,
        [tag.key]: queryParams[tag.key].filter(el => el.value !== tag.value)
      };
  }
};

const WrapExport = styled.div`
  position: absolute;
  right: 50px;
  top: 50%;
  transform: translate(0, -50%);
`;

export default AuditTrailHeader;
